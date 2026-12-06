import React from "react";
import { GROOVES, TRACK_BANDS, bandDuration } from "../lib/recordGeometry";
import { TRACKS } from "../lib/tracks";
import { ENVELOPE_WINDOW_SECONDS } from "../lib/tracks.generated";

// The geometry is in record radii; this SVG's viewBox is 200×200, so ×100.
const UNITS = 100;
const LABEL_RADIUS = GROOVES.label * UNITS;
const RIM_RADIUS = GROOVES.rim * UNITS;
const RUN_OUT_RADIUS = GROOVES.runOut * UNITS;
const TRACK_GAP = GROOVES.trackGap * UNITS;
const GROOVE_SPACING = 0.55;

// Colors are the pressing's (lib/pressings.ts), as CSS variables, so they follow the
// pick and the theme without re-rendering.

// Groove shading follows the music: loud passages are cut wider and catch more
// light, quiet ones read darker, as on a real pressing. RMS levels in this
// range map from darkest to brightest.
const QUIET_DB = -40;
const LOUD_DB = -13;

const LEAD_IN_RADIUS = GROOVES.leadIn * UNITS;
/** Where the lead-in groove starts, just inside the rim's inner line */
const LEAD_IN_START = RIM_RADIUS - 1.8;
/** The locked groove the lead-out ends in */
const LOCKED_RADIUS = RUN_OUT_RADIUS - 2.5;

interface Turn {
  d: string;
  stroke: string;
  opacity: number;
  width: number;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * One turn of a spiral, from `from` to `to` (radii, at 3 o'clock), as two half-circles.
 * Each half-circle is exact for a spiral that steps in by the same amount every half
 * turn, which is as close as the eye can tell at this pitch and far less markup than
 * tracing the curve. It runs anticlockwise going in, so the clockwise-turning record
 * carries the needle toward the label.
 */
function turn(from: number, to: number) {
  const half = (from + to) / 2;
  const arc = (a: number, b: number, x: number) => `A${round((a + b) / 2)} ${round((a + b) / 2)} 0 0 0 ${round(x)} 100`;
  return `M${round(100 + from)} 100${arc(from, half, 100 - half)}${arc(half, to, 100 + to)}`;
}

/** Average loudness (0 quiet – 1 loud) of a stretch of a track, from its envelope */
function loudness(trackIndex: number, from: number, to: number) {
  const { envelope } = TRACKS[trackIndex];
  const first = Math.floor(from / ENVELOPE_WINDOW_SECONDS);
  const last = Math.max(first, Math.ceil(to / ENVELOPE_WINDOW_SECONDS) - 1);
  let power = 0;
  let count = 0;
  for (let i = first; i <= last && i < envelope.length; i++) {
    power += 10 ** (envelope[i] / 10);
    count++;
  }
  if (count === 0) return 0;
  const db = 10 * Math.log10(power / count);
  return Math.max(0, Math.min(1, (db - QUIET_DB) / (LOUD_DB - QUIET_DB)));
}

// The side is one groove: in from the rim, around each track's band (as wide as its
// track is long, shaded by how loud each turn is), across the gaps between tracks in a
// single turn, and out through the dead wax to the locked groove. The lighter land
// between its turns is drawn as a second spiral, half a pitch in.
function buildGrooves() {
  const turns: Turn[] = [];
  const gaps: number[] = [];
  const plain = (from: number, to: number): Turn => ({
    d: turn(from, to),
    stroke: "var(--vinyl-groove-dark)",
    opacity: 0.5,
    width: round(GROOVE_SPACING * 0.5),
  });

  turns.push(plain(LEAD_IN_START, LEAD_IN_RADIUS));

  TRACK_BANDS.forEach((band, trackIndex) => {
    const outer = band.outer * UNITS;
    const inner = band.inner * UNITS;
    const duration = bandDuration(trackIndex);
    const timeAt = (r: number) => ((outer - r) / (outer - inner)) * duration;
    // A whole number of turns, so the groove leaves the band where it entered
    const count = Math.max(1, Math.round((outer - inner) / (GROOVE_SPACING * 2)));
    const pitch = (outer - inner) / count;

    for (let i = 0; i < count; i++) {
      const from = outer - i * pitch;
      const level = loudness(trackIndex, timeAt(from), timeAt(from - pitch));
      // A deterministic wobble on top, so even a steady passage doesn't look machined
      const wobble = 0.1 * Math.abs(Math.sin(from * 12.9898));
      // Rounded because Math.sin and Math.log10 can differ in the last digit
      // between Node and the browser, which breaks hydration.
      const shade = {
        opacity: round(0.3 + 0.5 * level + wobble),
        width: round(GROOVE_SPACING * (0.4 + 0.2 * level)),
      };
      turns.push({ d: turn(from, from - pitch), stroke: "var(--vinyl-groove-dark)", ...shade });
      if (i < count - 1) {
        turns.push({
          d: turn(from - pitch / 2, from - pitch * 1.5),
          stroke: "var(--vinyl-groove-light)",
          ...shade,
        });
      }
    }

    if (trackIndex < TRACK_BANDS.length - 1) {
      gaps.push(round(inner - TRACK_GAP / 2));
      turns.push(plain(inner, inner - TRACK_GAP));
    }
  });

  turns.push({ ...plain(RUN_OUT_RADIUS, LOCKED_RADIUS), stroke: "var(--vinyl-lead-out)" });

  return { turns, gaps };
}

const VinylGrooves = React.memo(() => {
  const { turns, gaps } = React.useMemo(buildGrooves, []);

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 200 200"
      style={{ pointerEvents: "none" }}
    >
      <defs>
        <path
          id="run-out-arc"
          d={`M 100,${100 + 39.8} A 39.8,39.8 0 1,1 100.01,${100 + 39.8}`}
        />
      </defs>

      {/* Raised rim */}
      <circle
        cx="100"
        cy="100"
        r={RIM_RADIUS}
        fill="none"
        stroke="var(--vinyl-rim)"
        strokeWidth="1.2"
      />
      <circle
        cx="100"
        cy="100"
        r={RIM_RADIUS - 1}
        fill="none"
        stroke="var(--vinyl-rim-inner)"
        strokeWidth="0.4"
      />

      {/* Smooth, glossier gaps between tracks, under the groove that crosses them */}
      {gaps.map((radius, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="var(--vinyl-gap)"
          strokeWidth={TRACK_GAP}
        />
      ))}

      {turns.map((groove, i) => (
        <path
          key={i}
          d={groove.d}
          fill="none"
          stroke={groove.stroke}
          strokeWidth={groove.width}
          opacity={groove.opacity}
        />
      ))}

      {/* The locked groove the lead-out ends in, and the ring at the label's edge */}
      <circle
        cx="100"
        cy="100"
        r={LOCKED_RADIUS}
        fill="none"
        stroke="var(--vinyl-lead-out)"
        strokeWidth="0.3"
      />
      <circle
        cx="100"
        cy="100"
        r={LABEL_RADIUS + 2.5}
        fill="none"
        stroke="var(--vinyl-lead-out)"
        strokeWidth="0.3"
      />

      {/* Hand-etched matrix number, like a real pressing, centred in the dead wax */}
      <text
        fill="var(--vinyl-etch)"
        style={{ fontSize: "2.2px", letterSpacing: "0.4px" }}
      >
        <textPath href="#run-out-arc" startOffset="8%">
          CV-2000-A1 ✱ SIDE A
        </textPath>
      </text>
    </svg>
  );
});

VinylGrooves.displayName = "VinylGrooves";

export default VinylGrooves;
