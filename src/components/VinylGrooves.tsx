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
 * A spiral as the radius it has at each half turn, starting at 3 o'clock. Each half turn
 * is drawn as a half-circle, which is exact for a spiral that steps in by the same
 * amount every half turn: as close as the eye can tell at this pitch, and far less
 * markup than tracing the curve. It runs anticlockwise going in, so the
 * clockwise-turning record carries the needle toward the label.
 */
type Spiral = readonly number[];

/** The half-circle a spiral follows through half turn `h` */
function halfTurn(spiral: Spiral, h: number) {
  const even = h % 2 === 0;
  const from = spiral[h];
  const to = spiral[h + 1];
  return {
    radius: (from + to) / 2,
    centre: 100 + ((even ? 1 : -1) * (from - to)) / 2,
    startAngle: even ? 0 : Math.PI,
  };
}

/** The point `position` half turns along a spiral, as "x y" */
function pointOn(spiral: Spiral, position: number) {
  const h = Math.min(Math.floor(position), spiral.length - 2);
  const { radius, centre, startAngle } = halfTurn(spiral, h);
  const angle = startAngle + (position - h) * Math.PI;
  // Rounded so Node and the browser agree on the markup
  return `${round(centre + radius * Math.cos(angle))} ${round(100 - radius * Math.sin(angle))}`;
}

/** The path along a spiral between two positions, counted in half turns */
function stretch(spiral: Spiral, start: number, end: number) {
  let d = `M${pointOn(spiral, start)}`;
  let position = start;
  while (position < end) {
    const h = Math.floor(position);
    const next = Math.min(h + 1, end);
    const radius = round(halfTurn(spiral, h).radius);
    d += `A${radius} ${radius} 0 0 0 ${pointOn(spiral, next)}`;
    position = next;
  }
  return d;
}

/** A fixed pseudo-random number from 0 to 1 for each whole number */
const scatter = (n: number) => (Math.imul(n, 0x9e3779b1) >>> 0) / 2 ** 32;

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
// track is long, shaded by how loud each turn is), across the space between tracks in
// one wider, silent turn, and out through the dead wax to the locked groove. The
// lighter land between its turns is a second spiral, half a pitch further in, and it
// runs through the space between tracks too, so nothing but the pitch marks a new song.
//
// The shade changes about once a turn, but never at the same angle twice: changes that
// lined up would draw a seam across the record from the label to the rim.
function buildGrooves() {
  interface Cut {
    from: number;
    to: number;
    stroke: string;
    opacity: number;
    width: number;
    /** Music and the silence between it have land beside them; lead-in and lead-out don't */
    land: boolean;
  }
  const plain = (from: number, to: number, stroke: string): Cut => ({
    from,
    to,
    stroke,
    opacity: 0.5,
    width: round(GROOVE_SPACING * 0.5),
    land: false,
  });
  // Rounded because Math.sin and Math.log10 can differ in the last digit
  // between Node and the browser, which breaks hydration.
  const music = (from: number, to: number, level: number): Cut => ({
    from,
    to,
    stroke: "var(--vinyl-groove-dark)",
    // A deterministic wobble on top, so even a steady passage doesn't look machined
    opacity: round(0.3 + 0.5 * level + 0.1 * Math.abs(Math.sin(from * 12.9898))),
    width: round(GROOVE_SPACING * (0.4 + 0.2 * level)),
    land: true,
  });

  // Every turn of the groove, outermost first
  const cut: Cut[] = [plain(LEAD_IN_START, LEAD_IN_RADIUS, "var(--vinyl-groove-dark)")];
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
      const to = from - pitch;
      cut.push(music(from, to, loudness(trackIndex, timeAt(from), timeAt(to))));
    }
    if (trackIndex < TRACK_BANDS.length - 1) {
      cut.push(music(inner, inner - TRACK_GAP, 0));
    }
  });
  cut.push(plain(RUN_OUT_RADIUS, LOCKED_RADIUS, "var(--vinyl-lead-out)"));

  const groove: number[] = [cut[0].from];
  cut.forEach(({ from, to }) => groove.push((from + to) / 2, to));
  // The land runs midway between one pass of the groove and the next
  const land = groove.slice(2).map((radius, h) => (groove[h] + radius) / 2);

  // Where each turn's shade takes over from the last, in half turns along the spiral:
  // somewhere in the turn's first four fifths, so no stretch is too short to see.
  const starts = cut.map((_turn, i) => (i === 0 ? 0 : 2 * i + 1.6 * scatter(i)));
  starts.push(2 * cut.length);

  const turns: Turn[] = [];
  cut.forEach(({ stroke, opacity, width, land: hasLand }, i) => {
    turns.push({ d: stretch(groove, starts[i], starts[i + 1]), stroke, opacity, width });
    if (hasLand && cut[i + 1]?.land) {
      turns.push({
        d: stretch(land, starts[i], starts[i + 1]),
        stroke: "var(--vinyl-groove-light)",
        opacity,
        width,
      });
    }
  });

  return turns;
}

const VinylGrooves = React.memo(() => {
  const turns = React.useMemo(buildGrooves, []);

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
