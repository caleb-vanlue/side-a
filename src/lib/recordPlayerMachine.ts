import { ARM_REST_ANGLE, ARM_REST_TOLERANCE, type NeedleZone } from "./recordGeometry";

/**
 * idle      – arm at rest
 * cueing    – arm gliding onto the record, to cueTime
 * playing   – needle in the groove; the arm follows the audio
 * paused    – needle in the groove, record stopped (paused from the lock
 *             screen, media keys or the OS)
 * returning – arm gliding back to rest
 * dragging  – the user is holding the arm
 */
export type PlayerMode = "idle" | "cueing" | "playing" | "paused" | "returning" | "dragging";

/**
 * What the hint says after the arm is set down beside the record instead of on it:
 * the first miss, then two lines each for edging closer and for backing away,
 * then nothing left to say. Whoever got that far is thanked, briefly, once the
 * record finally plays.
 */
export type NeedleTaunt =
  | "missed"
  | "closer"
  | "teasing"
  | "joke"
  | "sick-joke"
  | "speechless"
  | "thanks";

const CLOSER_TAUNTS: readonly NeedleTaunt[] = ["closer", "teasing"];
const AWAY_TAUNTS: readonly NeedleTaunt[] = ["joke", "sick-joke"];

/** Degrees within which two drops count as the same spot */
const SAME_SPOT_TOLERANCE = 0.5;

export interface PlayerState {
  mode: PlayerMode;
  /** Where the needle is headed while cueing, in seconds on the side */
  cueTime: number;
  /** Returning because the side ended: drop the needle on A1 once home */
  repeat: boolean;
  /** The record was playing when the arm was picked up, so the platter keeps turning */
  dragFromPlaying: boolean;
  /** The arm was picked up from idle, so setting it down beside the record is a miss */
  dragFromIdle: boolean;
  /** The hint's line while the arm sits where it missed; null for the usual nudge */
  taunt: NeedleTaunt | null;
  /** Arm angle of the last miss, which the next one is compared with */
  missAngle: number | null;
  /** Misses so far that landed closer to the record than the one before, and further from it */
  missesCloser: number;
  missesAway: number;
}

export type PlayerEvent =
  | { type: "PLAY"; sideTime: number }
  | { type: "PAUSE" }
  | { type: "STOP" }
  | { type: "SEEK"; sideTime: number }
  | { type: "NEEDLE_LANDED" }
  | { type: "ARM_SETTLED" }
  | { type: "SIDE_ENDED" }
  | { type: "DRAG_START" }
  | { type: "DRAG_END"; zone: NeedleZone; angle: number }
  | { type: "TAUNT_EXPIRED" };

/** No misses to hold against them: the start, and again once the record plays */
const NO_MISSES = {
  taunt: null,
  missAngle: null,
  missesCloser: 0,
  missesAway: 0,
} satisfies Partial<PlayerState>;

export const initialPlayerState: PlayerState = {
  mode: "idle",
  cueTime: 0,
  repeat: false,
  dragFromPlaying: false,
  dragFromIdle: false,
  ...NO_MISSES,
};

/** The record is on at last: forget the misses, and thank whoever ran the hint out of lines */
const missesForgiven = (state: PlayerState) =>
  ({
    ...NO_MISSES,
    taunt:
      state.missesCloser > CLOSER_TAUNTS.length || state.missesAway > AWAY_TAUNTS.length
        ? "thanks"
        : null,
  }) satisfies Partial<PlayerState>;

/**
 * The arm came down short of the rim. Lifting the needle off a playing record
 * and setting it aside is how you stop one, and putting the arm back at rest
 * is no miss either; only a drop from idle that lands somewhere else earns a line.
 */
function missedDrop(state: PlayerState, angle: number): PlayerState {
  const idle: PlayerState = { ...state, mode: "idle" };
  if (!state.dragFromIdle) return { ...idle, taunt: null };
  if (angle - ARM_REST_ANGLE < ARM_REST_TOLERANCE) return { ...idle, taunt: null };

  if (state.missAngle === null) return { ...idle, taunt: "missed", missAngle: angle };

  const moved = angle - state.missAngle;
  if (Math.abs(moved) < SAME_SPOT_TOLERANCE) return { ...idle, taunt: state.taunt ?? "missed" };

  // A larger angle swings the needle toward the record
  return moved > 0
    ? {
        ...idle,
        taunt: CLOSER_TAUNTS[state.missesCloser] ?? "speechless",
        missAngle: angle,
        missesCloser: state.missesCloser + 1,
      }
    : {
        ...idle,
        taunt: AWAY_TAUNTS[state.missesAway] ?? "speechless",
        missAngle: angle,
        missesAway: state.missesAway + 1,
      };
}

export function playerReducer(state: PlayerState, event: PlayerEvent): PlayerState {
  switch (event.type) {
    case "PLAY":
      // The needle is already in the groove; just start the record again
      if (state.mode === "paused") return { ...state, mode: "playing" };
      if (state.mode !== "idle" && state.mode !== "returning") return state;
      return {
        ...state,
        mode: "cueing",
        cueTime: event.sideTime,
        repeat: false,
        ...missesForgiven(state),
      };

    case "PAUSE":
      if (state.mode !== "playing") return state;
      return { ...state, mode: "paused" };

    case "STOP":
      if (state.mode !== "cueing" && state.mode !== "playing" && state.mode !== "paused") {
        return state;
      }
      return { ...state, mode: "returning", repeat: false };

    // Lift the needle and set it down somewhere else, as on a real deck
    case "SEEK":
      if (state.mode !== "playing" && state.mode !== "paused" && state.mode !== "cueing") {
        return state;
      }
      return { ...state, mode: "cueing", cueTime: event.sideTime };

    case "NEEDLE_LANDED":
      if (state.mode !== "cueing") return state;
      return { ...state, mode: "playing" };

    case "ARM_SETTLED":
      if (state.mode === "returning") {
        return state.repeat
          ? { ...state, mode: "cueing", cueTime: 0, repeat: false }
          : { ...state, mode: "idle" };
      }
      return state;

    case "SIDE_ENDED":
      if (state.mode !== "playing") return state;
      return { ...state, mode: "returning", repeat: true };

    case "DRAG_START":
      return {
        ...state,
        mode: "dragging",
        repeat: false,
        dragFromIdle: state.mode === "idle",
        dragFromPlaying: state.mode === "playing" || state.mode === "cueing",
      };

    case "DRAG_END":
      if (state.mode !== "dragging") return state;
      switch (event.zone) {
        case "off":
          return missedDrop(state, event.angle);
        case "run-out":
          return { ...state, mode: "returning", ...NO_MISSES };
        default:
          return { ...state, mode: "playing", ...missesForgiven(state) };
      }

    case "TAUNT_EXPIRED":
      return state.taunt === "thanks" ? { ...state, taunt: null } : state;
  }
}

/** The needle is in the groove and the record is meant to be sounding. */
export const selectIsPlaying = (state: PlayerState) => state.mode === "playing";

/** A track is on: playing, or paused with the needle still down. */
export const selectHasTrack = (state: PlayerState) =>
  state.mode === "playing" || state.mode === "paused";

/** The platter's motor: on from pressing play, and while the arm is held mid-record. */
export const selectMotorOn = (state: PlayerState) =>
  state.mode === "cueing" ||
  state.mode === "playing" ||
  (state.mode === "dragging" && state.dragFromPlaying);

export const selectCanStart = (state: PlayerState) =>
  state.mode === "idle" || state.mode === "returning" || state.mode === "paused";

export const selectCanStop = (state: PlayerState) =>
  state.mode === "cueing" || state.mode === "playing" || state.mode === "paused";
