import { SIDE_DURATION, TRACKS, trackStart } from "./tracks";

/**
 * Where the tone arm's needle sits on the record, and which moment of the side
 * that groove holds.
 *
 * The record and arm are laid out as one fixed-proportion turntable (TURNTABLE,
 * in record diameters), so the same arm angle puts the needle on the same
 * groove at every screen size. Everything below the layout is in record radii,
 * measured from the record's centre with y pointing down.
 */

/** The arm's drawing (components/ToneArm.tsx), in its own SVG units */
export const TONE_ARM_VIEWBOX = { width: 100, height: 300 };
export const TONE_ARM_PIVOT = { x: 50, y: 20 };
export const TONE_ARM_NEEDLE = { x: 50, y: 285 };

/**
 * The turntable, in record diameters. The record fills a 1×1 square at the
 * left; the arm's box sits to its right. The arm only ever swings left over
 * the record, so the box's empty right half may hang past the turntable's
 * width, which ends just past the pivot's base.
 */
export const TURNTABLE = {
  width: 1.24,
  arm: { left: 1.044, top: 0.05, width: 0.3, height: 0.9 },
} as const;

const armScale = TURNTABLE.arm.height / TONE_ARM_VIEWBOX.height;

/** Pivot relative to the record's centre, and arm length, in record radii */
export const ARM = {
  pivot: {
    x: 2 * (TURNTABLE.arm.left + TONE_ARM_PIVOT.x * armScale) - 1,
    y: 2 * (TURNTABLE.arm.top + TONE_ARM_PIVOT.y * armScale) - 1,
  },
  length: 2 * (TONE_ARM_NEEDLE.y - TONE_ARM_PIVOT.y) * armScale,
} as const;

/** Rest is 0°, hanging straight down; positive swings in over the record */
export const ARM_REST_ANGLE = 0;
/** Degrees from rest within which a dropped arm still counts as put back */
export const ARM_REST_TOLERANCE = 1;
export const MAX_ARM_ANGLE = 45;

/** Groove layout, in record radii (VinylGrooves draws these ×100) */
export const GROOVES = {
  rim: 0.994,
  /** Smooth lead-in between the rim and the first track */
  leadIn: 0.955,
  /** Smooth run-out ("dead wax") between the last track and the label */
  runOut: 0.46,
  /** Unmodulated gap separating one track's band from the next */
  trackGap: 0.016,
  label: 0.35,
} as const;

/**
 * Seconds at the end of each track (but the last) in which the needle crosses
 * the gap to the next band, like the quick spiral between songs on a real
 * side, so the arm glides from one song to the next instead of jumping. Every
 * track's last 2s is its silent trimmed tail (see the envelopes in
 * tracks.generated.ts), so the gap holds silence, as it should.
 */
export const GAP_CROSSING_SECONDS = 2;

const crossingSeconds = (trackIndex: number) =>
  trackIndex < TRACKS.length - 1
    ? Math.min(GAP_CROSSING_SECONDS, TRACKS[trackIndex].duration / 4)
    : 0;

/** Seconds of a track cut into its band; the rest crosses the gap after it */
export const bandDuration = (trackIndex: number) =>
  TRACKS[trackIndex].duration - crossingSeconds(trackIndex);

export interface TrackBand {
  outer: number;
  inner: number;
}

/**
 * One band per track, outermost first, each as wide as its track is long, like
 * a real side cut at a constant groove pitch.
 */
export const TRACK_BANDS: readonly TrackBand[] = (() => {
  const grooved =
    GROOVES.leadIn - GROOVES.runOut - GROOVES.trackGap * (TRACKS.length - 1);
  const cut = TRACKS.reduce((sum, _track, i) => sum + bandDuration(i), 0);
  let outer: number = GROOVES.leadIn;
  return TRACKS.map((_track, i) => {
    const inner = outer - (grooved * bandDuration(i)) / cut;
    const band = { outer, inner };
    outer = inner - GROOVES.trackGap;
    return band;
  });
})();

/**
 * Needle radius for a time on the side. Before the start it's on the lead-in;
 * after the end, the run-out. It never jumps: a track's last seconds ease the
 * needle across the gap onto the next band.
 */
export function radiusForSideTime(sideTime: number) {
  if (sideTime <= 0) return GROOVES.leadIn;
  if (sideTime >= SIDE_DURATION) return GROOVES.runOut;

  for (let i = TRACKS.length - 1; i >= 0; i--) {
    const start = trackStart(i);
    if (sideTime >= start) {
      const { outer, inner } = TRACK_BANDS[i];
      const time = sideTime - start;
      const cut = bandDuration(i);
      if (time <= cut) return outer - (time / cut) * (outer - inner);

      // Crossing the gap, easing in and out so the arm's speed changes smoothly
      const next = TRACK_BANDS[i + 1];
      if (!next) return inner;
      const progress = Math.min(1, (time - cut) / crossingSeconds(i));
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      return inner - eased * (inner - next.outer);
    }
  }
  return GROOVES.leadIn;
}

export type NeedleZone = "off" | "lead-in" | "grooves" | "run-out";

/**
 * What the needle would play if dropped at this radius: the side time under it,
 * snapped to the start of the next track when it's in the gap between bands.
 */
export function needleDrop(radius: number): { zone: NeedleZone; sideTime: number } {
  if (radius > GROOVES.rim) return { zone: "off", sideTime: 0 };
  if (radius >= GROOVES.leadIn) return { zone: "lead-in", sideTime: 0 };
  if (radius <= GROOVES.runOut) return { zone: "run-out", sideTime: SIDE_DURATION };

  for (let i = 0; i < TRACKS.length; i++) {
    const { outer, inner } = TRACK_BANDS[i];
    if (radius > outer) return { zone: "grooves", sideTime: trackStart(i) };
    if (radius >= inner) {
      const progress = (outer - radius) / (outer - inner);
      return {
        zone: "grooves",
        sideTime: trackStart(i) + progress * bandDuration(i),
      };
    }
  }
  return { zone: "run-out", sideTime: SIDE_DURATION };
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Distance of the needle from the record's centre at an arm angle */
export function radiusForAngle(angle: number) {
  const a = toRadians(angle);
  const x = ARM.pivot.x - ARM.length * Math.sin(a);
  const y = ARM.pivot.y + ARM.length * Math.cos(a);
  return Math.hypot(x, y);
}

/**
 * Arm angle that puts the needle at a radius: where the circle the needle
 * sweeps around the pivot crosses the groove's circle. Of the two crossings,
 * this is the one the arm reaches swinging in from rest.
 *
 * The needle sits at P + L·(−sin θ, cos θ), so |needle|² = r² reduces to
 * py·cos θ − px·sin θ = (r² − |P|² − L²) / 2L, i.e. d·cos(θ + φ) = k.
 */
export function angleForRadius(radius: number) {
  const { x: px, y: py } = ARM.pivot;
  const L = ARM.length;
  const d = Math.hypot(px, py);
  const k = (radius * radius - d * d - L * L) / (2 * L);
  const phi = Math.atan2(px, py);
  const cos = Math.max(-1, Math.min(1, k / d));
  return toDegrees(Math.acos(cos) - phi);
}

export const angleForSideTime = (sideTime: number) =>
  angleForRadius(radiusForSideTime(sideTime));

/** Arm angle for a pointer position; 0° hangs straight down, positive swings over the record. */
export function armAngleFromPointer(
  pivot: { x: number; y: number },
  clientX: number,
  clientY: number
) {
  const angle = toDegrees(Math.atan2(-(clientX - pivot.x), clientY - pivot.y));
  return Math.max(ARM_REST_ANGLE, Math.min(MAX_ARM_ANGLE, angle));
}
