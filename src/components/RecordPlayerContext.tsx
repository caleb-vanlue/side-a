"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  animate,
  useMotionValue,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";
import Granim from "granim";
import {
  ARM_REST_ANGLE,
  angleForSideTime,
  needleDrop,
  radiusForAngle,
} from "../lib/recordGeometry";
import {
  initialPlayerState,
  type NeedleTaunt,
  playerReducer,
  selectCanStart,
  selectCanStop,
  selectHasTrack,
  selectIsPlaying,
  selectMotorOn,
  type PlayerMode,
} from "../lib/recordPlayerMachine";
import {
  getAudioEngine,
  type EngineSnapshot,
  type EngineStatus,
} from "../lib/audio/AudioEngine";
import { SIDE_DURATION, toSidePosition, toSideTime } from "../lib/tracks";
import useTheme from "../hooks/useTheme";
import PlayerDebug from "./PlayerDebug";

// Each theme's ground (globals.css, --sa-ground), where the gradient rests and starts from
const IDLE_GROUND = {
  day: ["#F7F2E4", "#F7F2E4"],
  night: ["#0F1A2E", "#0F1A2E"],
};

// The gradient behind the site while a record plays. Day keeps the original pastels;
// night moves from the record label's blue through sea greens.
const PLAYING_GRADIENTS = {
  day: [
    ["#E0F2F1", "#B2DFDB"],
    ["#B2DFDB", "#BBDEFB"],
    ["#BBDEFB", "#D1C4E9"],
    ["#D1C4E9", "#F8BBD0"],
    ["#F8BBD0", "#FFECB3"],
    ["#FFECB3", "#C8E6C9"],
    ["#C8E6C9", "#E0F2F1"],
  ],
  // The label's blue, then deep sea, teal and pine, with no purples. Cream text keeps
  // at least 8.4:1 over the brightest of them (teal).
  night: [
    ["#1D3461", "#0F1A2E"],
    ["#1A3E5C", "#0F1A2E"],
    ["#174652", "#0F1C2B"],
    ["#17423A", "#0E1D22"],
    ["#1D3461", "#0F1A2E"],
  ],
};

// Overdamped, so the arm glides into place without bouncing
const ARM_SPRING = {
  type: "spring",
  stiffness: 30,
  damping: 12,
  restDelta: 0.05,
  restSpeed: 0.05,
} as const;

// The needle counts as down once the glide is this close to the groove; the
// last fraction of a degree eases into the audio's position instead.
const LANDING_TOLERANCE_DEG = 0.6;
// Time constant for easing the arm onto the audio's position after landing
const ARM_FOLLOW_EASE_MS = 120;
// Pressing play this close to the end of the side starts it over
const SIDE_END_MARGIN_S = 1;

// The record stops turning while the audio isn't actually sounding
const SILENT_STATUSES: EngineStatus[] = ["blocked", "buffering", "interrupted", "failed"];
const SOUNDING_STATUSES: EngineStatus[] = ["loading", "playing", "buffering"];

const SERVER_ENGINE_SNAPSHOT: EngineSnapshot = { status: "idle", trackIndex: 0 };
const subscribeToEngine = (listener: () => void) => getAudioEngine().subscribe(listener);
const getEngineSnapshot = () => getAudioEngine().getSnapshot();
const getServerEngineSnapshot = () => SERVER_ENGINE_SNAPSHOT;

const isPageHidden = () => document.visibilityState === "hidden";

/** Where pressing play picks up: where the needle was lifted, or the top of the side. */
function resumeSideTime() {
  const sideTime = toSideTime(getAudioEngine().position());
  return sideTime >= SIDE_DURATION - SIDE_END_MARGIN_S ? 0 : sideTime;
}

/**
 * Glides the arm to an angle, or puts it there at once while the page is
 * hidden: animation frames don't run in a background tab, so a glide would
 * never finish and the music behind it would never start.
 */
function moveArm(
  armRotation: MotionValue<number>,
  target: number,
  onArrive: () => void,
  onUpdate?: (angle: number) => void
) {
  let arrived = false;
  const arrive = () => {
    if (arrived) return;
    arrived = true;
    onArrive();
  };

  if (isPageHidden()) {
    armRotation.set(target);
    arrive();
    return () => {};
  }

  const controls: AnimationPlaybackControls = animate(armRotation, target, {
    ...ARM_SPRING,
    onUpdate: (angle) => {
      onUpdate?.(angle);
      if (Math.abs(angle - target) < LANDING_TOLERANCE_DEG) arrive();
    },
    onComplete: arrive,
  });

  // Hidden mid-glide: finish it now, or it would wait for the page to come back
  const handleVisibilityChange = () => {
    if (!isPageHidden()) return;
    controls.stop();
    armRotation.set(target);
    arrive();
  };
  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    controls.stop();
  };
}

interface RecordPlayerContextType {
  mode: PlayerMode;
  /** Needle in the groove and the record meant to be sounding */
  isPlaying: boolean;
  /** A track is on, playing or paused */
  hasTrack: boolean;
  /** The platter is turning: the motor is on and the audio isn't stuck */
  isSpinning: boolean;
  canStart: boolean;
  canStop: boolean;
  /** The hint's line after the arm was set down beside the record; null for the usual nudge */
  needleTaunt: NeedleTaunt | null;
  /** Tone arm angle in degrees. Updated every frame without re-rendering. */
  armRotation: MotionValue<number>;
  play: () => void;
  stop: () => void;
  startArmDrag: () => void;
  endArmDrag: () => void;
  volume: number;
  setVolume: (volume: number) => void;
  currentTrackIndex: number;
  audioStatus: EngineStatus;
}

/** How long the hint says thanks once the record plays */
const THANKS_MS = 3500;

const RecordPlayerContext = createContext<RecordPlayerContextType | null>(
  null
);

export const useRecordPlayer = () => {
  const context = useContext(RecordPlayerContext);
  if (!context) {
    throw new Error("useRecordPlayer must be used within RecordPlayerProvider");
  }
  return context;
};

export function RecordPlayerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState);
  const [volume, setVolume] = useState(0.5);
  const armRotation = useMotionValue(ARM_REST_ANGLE);
  const engineState = useSyncExternalStore(
    subscribeToEngine,
    getEngineSnapshot,
    getServerEngineSnapshot
  );

  // For the engine's callbacks, which arrive outside React's render cycle
  const modeRef = useRef(state.mode);
  useEffect(() => {
    modeRef.current = state.mode;
  }, [state.mode]);

  const isPlaying = selectIsPlaying(state);
  const isSpinning =
    selectMotorOn(state) && !SILENT_STATUSES.includes(engineState.status);

  // Requests from the lock screen, media keys, the OS and other tabs
  useEffect(() => {
    const engine = getAudioEngine();
    engine.setHandlers({
      onRemotePlay: () => {
        const mode = modeRef.current;
        if (mode === "paused") {
          // Inside the media session's gesture, so the browser allows it
          engine.play();
          dispatch({ type: "PLAY", sideTime: 0 });
          return;
        }
        if (mode !== "idle" && mode !== "returning") return;
        const sideTime = resumeSideTime();
        if (isPageHidden()) {
          engine.cue(toSidePosition(sideTime));
          engine.play();
        }
        dispatch({ type: "PLAY", sideTime });
      },
      onRemotePause: () => {
        const mode = modeRef.current;
        dispatch(mode === "cueing" ? { type: "STOP" } : { type: "PAUSE" });
      },
      onRemoteStop: () => dispatch({ type: "STOP" }),
      onRemoteSeek: (target) => {
        const mode = modeRef.current;
        // Nobody can watch the arm move, or nothing's on: just move the playhead
        if (isPageHidden() || mode === "idle" || mode === "returning") {
          engine.cue(target);
          return;
        }
        dispatch({ type: "SEEK", sideTime: toSideTime(target) });
      },
      onInterrupted: () => dispatch({ type: "PAUSE" }),
      onTakenOver: () => dispatch({ type: "STOP" }),
      onSideEnded: (continued) => {
        // When it carried on to A1 by itself, the arm just follows
        if (!continued) dispatch({ type: "SIDE_ENDED" });
      },
    });
    return () => engine.setHandlers(null);
  }, []);

  // Each mode drives the audio and the arm. Per-frame angles stay out of React.
  useEffect(() => {
    const engine = getAudioEngine();
    let cleanup: (() => void) | undefined;

    switch (state.mode) {
      case "cueing": {
        const target = angleForSideTime(state.cueTime);
        const position = toSidePosition(state.cueTime);
        const isSounding = SOUNDING_STATUSES.includes(engine.getSnapshot().status);
        // A lock-screen play on a hidden page has already started the audio
        if (!(isPageHidden() && isSounding)) {
          engine.pause();
          engine.cue(position);
        }
        cleanup = moveArm(armRotation, target, () =>
          dispatch({ type: "NEEDLE_LANDED" })
        );
        break;
      }

      case "playing": {
        engine.play();
        // Ease from wherever the arm landed onto the audio's position, then follow it
        const followAngle = () => angleForSideTime(toSideTime(engine.position()));
        let offset = armRotation.get() - followAngle();
        let last = performance.now();
        let frameId = 0;
        const follow = (now: number) => {
          offset *= Math.exp(-Math.max(0, now - last) / ARM_FOLLOW_EASE_MS);
          last = now;
          armRotation.set(followAngle() + (Math.abs(offset) < 0.001 ? 0 : offset));
          frameId = requestAnimationFrame(follow);
        };
        frameId = requestAnimationFrame(follow);
        cleanup = () => cancelAnimationFrame(frameId);
        break;
      }

      case "paused":
        engine.pause();
        break;

      case "returning":
        engine.pause();
        cleanup = moveArm(armRotation, ARM_REST_ANGLE, () =>
          dispatch({ type: "ARM_SETTLED" })
        );
        break;

      case "dragging":
        engine.pause();
        break;

      case "idle":
        break;
    }

    return cleanup;
  }, [state.mode, state.cueTime, armRotation]);

  useEffect(() => {
    getAudioEngine().setVolume(volume);
  }, [volume]);

  // The hint's thanks, for finally playing the record, lasts a few seconds
  useEffect(() => {
    if (state.taunt !== "thanks") return;
    const timer = setTimeout(() => dispatch({ type: "TAUNT_EXPIRED" }), THANKS_MS);
    return () => clearTimeout(timer);
  }, [state.taunt]);

  const play = useCallback(
    () => dispatch({ type: "PLAY", sideTime: resumeSideTime() }),
    []
  );
  const stop = useCallback(() => dispatch({ type: "STOP" }), []);
  const startArmDrag = useCallback(() => {
    // Stop any glide immediately rather than waiting for the effect to re-run
    armRotation.stop();
    dispatch({ type: "DRAG_START" });
  }, [armRotation]);
  const endArmDrag = useCallback(() => {
    // Dropping the needle plays whatever is in the groove under it
    const drop = needleDrop(radiusForAngle(armRotation.get()));
    if (drop.zone === "lead-in" || drop.zone === "grooves") {
      getAudioEngine().cue(toSidePosition(drop.sideTime));
    }
    dispatch({ type: "DRAG_END", zone: drop.zone, angle: armRotation.get() });
  }, [armRotation]);

  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const granimRef = useRef<Granim | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    granimRef.current = new Granim({
      element: canvasRef.current,
      direction: "radial",
      isPausedWhenNotInView: false,
      states: {
        // Idle: still, in the page's own ground, so pressing play fades from the page
        // into the playing colors. Day is the default theme, so it's Granim's first state.
        "default-state": {
          gradients: [IDLE_GROUND.day, IDLE_GROUND.day],
          transitionSpeed: 500,
          loop: false,
        },
        "idle-night": {
          gradients: [IDLE_GROUND.night, IDLE_GROUND.night],
          transitionSpeed: 500,
          loop: false,
        },
        "playing-day": {
          gradients: PLAYING_GRADIENTS.day,
          transitionSpeed: 5000,
          loop: true,
        },
        "playing-night": {
          gradients: PLAYING_GRADIENTS.night,
          transitionSpeed: 5000,
          loop: true,
        },
      },
    });

    return () => {
      granimRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    granimRef.current?.changeState(
      isPlaying ? `playing-${theme}` : theme === "night" ? "idle-night" : "default-state"
    );
  }, [isPlaying, theme]);

  const value = useMemo<RecordPlayerContextType>(
    () => ({
      mode: state.mode,
      isPlaying,
      hasTrack: selectHasTrack(state),
      isSpinning,
      canStart: selectCanStart(state),
      canStop: selectCanStop(state),
      needleTaunt: state.taunt,
      armRotation,
      play,
      stop,
      startArmDrag,
      endArmDrag,
      volume,
      setVolume,
      currentTrackIndex: engineState.trackIndex,
      audioStatus: engineState.status,
    }),
    [
      state,
      isPlaying,
      isSpinning,
      armRotation,
      play,
      stop,
      startArmDrag,
      endArmDrag,
      volume,
      engineState,
    ]
  );

  return (
    <RecordPlayerContext.Provider value={value}>
      {/* The playing gradient, behind every page while a record plays */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ease-in-out"
        style={{ zIndex: -10, opacity: isPlaying ? 1 : 0 }}
      />
      {children}
      {process.env.NODE_ENV !== "production" && <PlayerDebug />}
    </RecordPlayerContext.Provider>
  );
}
