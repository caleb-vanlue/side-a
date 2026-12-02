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
} from "react";
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";
import Granim from "granim";
import { VINYL_CONSTANTS } from "../lib/constants";
import {
  initialPlayerState,
  isNeedleDown,
  playerReducer,
  selectCanStart,
  selectCanStop,
  selectIsPlaying,
  selectIsSpinning,
  type PlayerMode,
} from "../lib/recordPlayerMachine";
import useTrackPlayback from "../hooks/useTrackPlayback";
import useTheme from "../hooks/useTheme";

// Each theme's ground (globals.css, --sa-ground), where the gradient rests and starts from
const IDLE_GROUND = {
  day: ["#F7F2E4", "#F7F2E4"],
  night: ["#0F1A2E", "#0F1A2E"],
};

// The gradient behind the site while a record plays. Day keeps the original pastels;
// night moves through the record label's blues.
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
  // The label's blues: navy, indigo, violet, plum, deep sea and teal. Cream text keeps
  // at least 8.5:1 over the brightest of them.
  night: [
    ["#1D3461", "#0F1A2E"],
    ["#28306B", "#111C35"],
    ["#382B62", "#161936"],
    ["#3D2756", "#171833"],
    ["#1A3E5C", "#0F1A2E"],
    ["#174652", "#0F1C2B"],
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

interface RecordPlayerContextType {
  mode: PlayerMode;
  isPlaying: boolean;
  isSpinning: boolean;
  canStart: boolean;
  canStop: boolean;
  /** Tone arm angle in degrees. Updated every frame without re-rendering. */
  armRotation: MotionValue<number>;
  play: (cueTarget: number) => void;
  stop: () => void;
  startArmDrag: () => void;
  endArmDrag: () => void;
  volume: number;
  setVolume: (volume: number) => void;
  currentTrackIndex: number;
}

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
  const armRotation = useMotionValue(0);
  const needleDownRef = useRef(false);

  const isPlaying = selectIsPlaying(state);
  const isSpinning = selectIsSpinning(state);

  const { currentTrackIndex } = useTrackPlayback({
    shouldPlay: isPlaying,
    volume,
  });

  // Per-frame angle changes stay out of React; only threshold crossings dispatch
  useMotionValueEvent(armRotation, "change", (angle) => {
    const needleDown = isNeedleDown(angle, needleDownRef.current);
    if (needleDown !== needleDownRef.current) {
      needleDownRef.current = needleDown;
      dispatch({ type: "NEEDLE_CHANGED", needleDown });
    }
  });

  useEffect(() => {
    const settle = () => dispatch({ type: "ARM_SETTLED" });
    let controls: AnimationPlaybackControls | undefined;

    switch (state.mode) {
      case "cueing":
        controls = animate(armRotation, state.cueTarget, {
          ...ARM_SPRING,
          onComplete: settle,
        });
        break;
      case "returning":
        controls = animate(armRotation, 0, {
          ...ARM_SPRING,
          onComplete: settle,
        });
        break;
      case "playing": {
        const remaining =
          VINYL_CONSTANTS.NEEDLE_SETTLED_POSITION - armRotation.get();
        if (remaining > 0) {
          controls = animate(
            armRotation,
            VINYL_CONSTANTS.NEEDLE_SETTLED_POSITION,
            {
              type: "tween",
              ease: "linear",
              duration: remaining / VINYL_CONSTANTS.TONE_ARM_CREEP_SPEED,
            }
          );
        }
        break;
      }
    }

    return () => controls?.stop();
  }, [state.mode, state.cueTarget, armRotation]);

  const play = useCallback(
    (cueTarget: number) => dispatch({ type: "PLAY", cueTarget }),
    []
  );
  const stop = useCallback(() => dispatch({ type: "STOP" }), []);
  const startArmDrag = useCallback(() => {
    // Stop any glide immediately rather than waiting for the effect to re-run
    armRotation.stop();
    dispatch({ type: "DRAG_START" });
  }, [armRotation]);
  const endArmDrag = useCallback(() => dispatch({ type: "DRAG_END" }), []);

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
      isSpinning,
      canStart: selectCanStart(state),
      canStop: selectCanStop(state),
      armRotation,
      play,
      stop,
      startArmDrag,
      endArmDrag,
      volume,
      setVolume,
      currentTrackIndex,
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
      currentTrackIndex,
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
    </RecordPlayerContext.Provider>
  );
}
