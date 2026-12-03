#!/usr/bin/env node
/**
 * Encodes the lossless masters in audio-masters/ into the files the site plays.
 *
 *   node scripts/encode-audio.mjs
 *
 * For each track in scripts/audio-tracks.json it trims the silence at both ends
 * (with short fades so the cuts can't click), levels it to the target loudness,
 * limits true peaks only where the gain would push them past the ceiling, and
 * writes:
 *   public/audio/<id>.webm   Opus 160 kbps VBR, for browsers that play it
 *   public/audio/<id>.m4a    AAC 256 kbps (Apple's encoder), for everyone else
 *   src/lib/tracks.generated.ts   durations, sources and a loudness envelope
 *
 * Needs ffmpeg built with libopus and AudioToolbox (Homebrew's ffmpeg on macOS).
 * The output is committed, so neither the masters nor ffmpeg are needed to build.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = JSON.parse(readFileSync(path.join(ROOT, "scripts/audio-tracks.json"), "utf8"));
const MASTERS_DIR = path.join(ROOT, "audio-masters");
const OUT_DIR = path.join(ROOT, "public/audio");
const ARTWORK = path.join(OUT_DIR, "artwork-512.png");
const MANIFEST = path.join(ROOT, "src/lib/tracks.generated.ts");

// The limiter runs at 4x the sample rate so it catches peaks between samples,
// with a little margin under the ceiling for the resampling back down.
const OVERSAMPLED_RATE = 192_000;
const LIMITER_MARGIN_DB = 0.2;
// One loudness value per second of audio, for drawing the grooves
const ENVELOPE_WINDOW_SECONDS = 1;
const ENVELOPE_FLOOR_DB = -60;

function ffmpeg(args, { stdout = false } = {}) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-y", ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw new Error(`Could not run ffmpeg: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed (exit ${result.status}):\n  ffmpeg ${args.join(" ")}\n${result.stderr.slice(-2000)}`);
  }
  return stdout ? result.stdout : result.stderr;
}

function ffprobeSamples(file) {
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "a:0", "-count_packets", "-show_entries",
     "stream=sample_rate,duration_ts,duration", "-of", "json", file],
    { encoding: "utf8" }
  );
  if (result.status !== 0) throw new Error(`ffprobe failed on ${file}: ${result.stderr}`);
  const stream = JSON.parse(result.stdout).streams[0];
  return { sampleRate: Number(stream.sample_rate), duration: Number(stream.duration) };
}

/** Integrated loudness (LUFS) and true peak (dBTP) of a file, after an optional filter chain. */
function measureLoudness(file, filters = "") {
  const chain = [filters, "ebur128=peak=true:framelog=quiet"].filter(Boolean).join(",");
  const log = ffmpeg(["-i", file, "-af", chain, "-f", "null", "-"]);
  const summary = log.slice(log.lastIndexOf("Summary:"));
  const integrated = summary.match(/I:\s+(-?[\d.]+|-inf) LUFS/);
  const peak = summary.match(/True peak:\s+Peak:\s+(-?[\d.]+|-inf) dBFS/);
  if (!integrated || !peak) throw new Error(`Could not read loudness of ${file}:\n${summary}`);
  return { lufs: Number(integrated[1]), truePeak: Number(peak[1]) };
}

/** RMS level per window in dBFS, clamped to the floor, rounded for a compact manifest. */
function measureEnvelope(file, sampleRate) {
  const windowSamples = Math.round(sampleRate * ENVELOPE_WINDOW_SECONDS);
  const out = ffmpeg(
    ["-i", file, "-af",
     `asetnsamples=n=${windowSamples}:p=0,astats=metadata=1:reset=1:measure_perchannel=none:measure_overall=RMS_level,` +
       "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-",
     "-f", "null", "-"],
    { stdout: true }
  );
  return [...out.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map(([, value]) => {
    const db = value === "-inf" ? ENVELOPE_FLOOR_DB : Number(value);
    return Math.round(Math.max(ENVELOPE_FLOOR_DB, db));
  });
}

function trimFilters(track, fadeOutStart) {
  return [
    `atrim=start=${track.inSeconds}:end=${track.outSeconds}`,
    "asetpts=PTS-STARTPTS",
    `afade=t=in:d=${CONFIG.fadeInSeconds}`,
    `afade=t=out:st=${fadeOutStart}:d=${CONFIG.fadeOutSeconds}`,
  ].join(",");
}

function metadataArgs(track, index) {
  return [
    "-metadata", `title=${track.title}`,
    "-metadata", `artist=${CONFIG.artist}`,
    "-metadata", `album_artist=${CONFIG.artist}`,
    "-metadata", `album=${CONFIG.album}`,
    "-metadata", `track=${index + 1}/${CONFIG.tracks.length}`,
  ];
}

function encodeTrack(track, index, workDir) {
  const master = path.join(MASTERS_DIR, track.master);
  if (!existsSync(master)) throw new Error(`Missing master for "${track.title}": ${master}`);

  const length = track.outSeconds - track.inSeconds;
  const trims = trimFilters(track, length - CONFIG.fadeOutSeconds);

  // Pass 1: loudness of the trimmed track, to work out the gain
  const before = measureLoudness(master, trims);
  const gainDb = CONFIG.targetLufs - before.lufs;
  const needsLimiter = before.truePeak + gainDb > CONFIG.truePeakCeilingDb;
  const limit = 10 ** ((CONFIG.truePeakCeilingDb - LIMITER_MARGIN_DB) / 20);

  const level = [
    `volume=${gainDb.toFixed(2)}dB`,
    ...(needsLimiter
      ? [
          `aresample=${OVERSAMPLED_RATE}`,
          // level=0 keeps the limiter from re-normalizing; latency=1 removes its lookahead delay
          `alimiter=limit=${limit.toFixed(4)}:attack=2:release=80:level=0:latency=1`,
          "aresample=48000",
        ]
      : []),
  ].join(",");

  // Pass 2: the levelled master, as 32-bit float so nothing is lost before encoding
  const levelled = path.join(workDir, `${track.id}.wav`);
  ffmpeg(["-i", master, "-af", `${trims},${level}`, "-ar", "48000", "-c:a", "pcm_f32le", levelled]);
  const after = measureLoudness(levelled);
  const { sampleRate, duration } = ffprobeSamples(levelled);

  const webm = path.join(OUT_DIR, `${track.id}.webm`);
  ffmpeg([
    "-i", levelled, "-map_metadata", "-1", ...metadataArgs(track, index),
    "-c:a", "libopus", "-b:a", "160k", "-vbr", "on", "-compression_level", "10",
    "-application", "audio", webm,
  ]);

  const m4a = path.join(OUT_DIR, `${track.id}.m4a`);
  const hasArtwork = existsSync(ARTWORK);
  ffmpeg([
    "-i", levelled,
    ...(hasArtwork ? ["-i", ARTWORK, "-map", "0:a", "-map", "1:v", "-c:v", "copy", "-disposition:v", "attached_pic"] : []),
    "-map_metadata", "-1", ...metadataArgs(track, index),
    // AudioToolbox takes 16-bit input; dither the float master down to it
    "-af", "aresample=osf=s16:dither_method=triangular_hp",
    "-c:a", "aac_at", "-aac_at_mode", "cvbr", "-b:a", "256k",
    "-movflags", "+faststart", m4a,
  ]);

  const encoded = { webm: measureLoudness(webm), m4a: measureLoudness(m4a) };

  return {
    manifest: {
      id: track.id,
      title: track.title,
      duration: Math.round(duration * 1000) / 1000,
      sources: [
        { src: `/audio/${track.id}.webm`, type: 'audio/webm; codecs="opus"' },
        { src: `/audio/${track.id}.m4a`, type: 'audio/mp4; codecs="mp4a.40.2"' },
      ],
      envelope: measureEnvelope(levelled, sampleRate),
    },
    report: {
      track: track.title,
      trimmed: `${track.inSeconds}s → ${track.outSeconds}s`,
      length: `${duration.toFixed(2)}s`,
      "master LUFS": before.lufs,
      "gain dB": Number(gainDb.toFixed(2)),
      limited: needsLimiter ? "yes" : "no",
      "out LUFS": after.lufs,
      "out dBTP": after.truePeak,
      "opus dBTP": encoded.webm.truePeak,
      "aac dBTP": encoded.m4a.truePeak,
    },
  };
}

// One field per line, with the envelope kept on a single line so the file stays readable
function formatTrack(track) {
  const sources = track.sources
    .map((source) => `      { src: ${JSON.stringify(source.src)}, type: ${JSON.stringify(source.type)} },`)
    .join("\n");
  return `  {
    id: ${JSON.stringify(track.id)},
    title: ${JSON.stringify(track.title)},
    duration: ${track.duration},
    sources: [
${sources}
    ],
    envelope: [${track.envelope.join(", ")}],
  },`;
}

function writeManifest(tracks) {
  const body = `// Generated by scripts/encode-audio.mjs from scripts/audio-tracks.json. Don't edit by hand.

export interface GeneratedTrack {
  id: string;
  title: string;
  /** Seconds, after trimming */
  duration: number;
  /** In order of preference; the player uses the first one the browser can play */
  sources: { src: string; type: string }[];
  /** RMS level in dBFS for each ${ENVELOPE_WINDOW_SECONDS}s of audio, floored at ${ENVELOPE_FLOOR_DB} */
  envelope: number[];
}

export const ARTIST = ${JSON.stringify(CONFIG.artist)};
export const ALBUM = ${JSON.stringify(CONFIG.album)};
export const ENVELOPE_WINDOW_SECONDS = ${ENVELOPE_WINDOW_SECONDS};
export const ENVELOPE_FLOOR_DB = ${ENVELOPE_FLOOR_DB};

export const GENERATED_TRACKS: GeneratedTrack[] = [
${tracks.map(formatTrack).join("\n")}
];
`;
  writeFileSync(MANIFEST, body);
}

const workDir = mkdtempSync(path.join(tmpdir(), "side-a-audio-"));
try {
  const results = CONFIG.tracks.map((track, index) => {
    console.log(`Encoding ${track.title}…`);
    return encodeTrack(track, index, workDir);
  });
  writeManifest(results.map((result) => result.manifest));
  console.table(results.map((result) => result.report));
  console.log(`Wrote ${path.relative(ROOT, MANIFEST)} and ${results.length * 2} files in public/audio`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
