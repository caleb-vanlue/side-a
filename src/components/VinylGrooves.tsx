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

interface Groove {
  radius: number;
  stroke: string;
  opacity: number;
  width: number;
}

interface TrackGap {
  radius: number;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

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

// One band of fine grooves per track, outermost first, each as wide as its
// track is long, shaded by how loud that stretch of the track is.
function buildGrooves() {
  const grooves: Groove[] = [];
  const gaps: TrackGap[] = [];

  TRACK_BANDS.forEach((band, trackIndex) => {
    const outer = band.outer * UNITS;
    const inner = band.inner * UNITS;
    const duration = bandDuration(trackIndex);
    const timeAt = (r: number) => ((outer - r) / (outer - inner)) * duration;

    for (let r = outer, i = 0; r > inner; r -= GROOVE_SPACING, i++) {
      const level = loudness(trackIndex, timeAt(r), timeAt(Math.max(inner, r - GROOVE_SPACING)));
      // A deterministic wobble on top, so even a steady passage doesn't look machined
      const wobble = 0.1 * Math.abs(Math.sin(r * 12.9898));
      grooves.push({
        radius: round(r),
        stroke: i % 2 === 0 ? "var(--vinyl-groove-light)" : "var(--vinyl-groove-dark)",
        // Rounded because Math.sin and Math.log10 can differ in the last digit
        // between Node and the browser, which breaks hydration.
        opacity: round(0.3 + 0.5 * level + wobble),
        width: round(GROOVE_SPACING * (0.4 + 0.2 * level)),
      });
    }
    if (trackIndex < TRACK_BANDS.length - 1) {
      gaps.push({ radius: round(inner - TRACK_GAP / 2) });
    }
  });

  return { grooves, gaps };
}

const VinylGrooves = React.memo(() => {
  const { grooves, gaps } = React.useMemo(buildGrooves, []);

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

      {grooves.map((groove, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={groove.radius}
          fill="none"
          stroke={groove.stroke}
          strokeWidth={groove.width}
          opacity={groove.opacity}
        />
      ))}

      {/* Smooth, glossier gaps between tracks */}
      {gaps.map((gap, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={gap.radius}
          fill="none"
          stroke="var(--vinyl-gap)"
          strokeWidth={TRACK_GAP}
        />
      ))}

      {/* Lead-out spiral and locked groove in the dead wax */}
      <circle
        cx="100"
        cy="100"
        r={RUN_OUT_RADIUS - 2.5}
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
