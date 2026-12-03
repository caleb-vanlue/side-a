"use client";

import { useCallback, type CSSProperties } from "react";
import {
  PlayerControls,
  ProjectCard,
  VinylRecord,
  ToneArmContainer,
} from "../components";
import { Navigation } from "../components/layout";
import NeedleHint from "../components/NeedleHint";
import useMediaQuery from "../hooks/useMediaQuery";
import { useRecordPlayer } from "../components/RecordPlayerContext";
import { GROOVES, TURNTABLE, angleForRadius } from "../lib/recordGeometry";

// Play sets the needle down on the lead-in, the same groove at every size
const CUE_ANGLE = angleForRadius(GROOVES.leadIn);

// Positions within the turntable, in record diameters (see recordGeometry.ts)
const inRecords = (n: number) => `calc(var(--record) * ${n})`;

const TURNTABLE_STYLE = {
  "--turntable-width": TURNTABLE.width,
  transformStyle: "preserve-3d",
  perspective: "1000px",
  transform: "translateZ(0)",
} as CSSProperties;

const ARM_AREA_STYLE: CSSProperties = {
  left: inRecords(TURNTABLE.arm.left),
  top: inRecords(TURNTABLE.arm.top),
  width: inRecords(TURNTABLE.arm.width),
  height: inRecords(TURNTABLE.arm.height),
  isolation: "isolate",
  transformStyle: "preserve-3d",
  transform: "translateZ(0.1px)",
};

// Aligned to the arm area's right edge, which hangs past the turntable's
const HINT_STYLE: CSSProperties = {
  right: inRecords(TURNTABLE.width - TURNTABLE.arm.left - TURNTABLE.arm.width),
};

export default function HomePage() {
  const {
    mode,
    isPlaying,
    isSpinning,
    canStart,
    canStop,
    currentTrackIndex,
    play,
    stop,
  } = useRecordPlayer();

  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const handleStart = useCallback(() => play(CUE_ANGLE), [play]);

  return (
    <main className="relative min-h-svh overflow-hidden">
      <div className="relative z-30">
        <Navigation />
      </div>

      <div
        className={`
          fixed z-20
          ${isDesktop ? "top-24 left-10" : "top-20 left-0 right-0 px-3"}
          transition-all duration-500 ease-in-out
        `}
      >
        <ProjectCard isVisible={isPlaying} trackIndex={currentTrackIndex} />
      </div>

      {/* A phone on its side has no room above the record for the card, so the record moves beside it */}
      <div
        className={`relative z-10 flex min-h-svh flex-col items-center justify-center p-4 [@media(orientation:landscape)_and_(max-height:500px)]:pl-[300px] ${
          isDesktop ? "pt-24" : "pt-16"
        }`}
      >
        {/* One fixed-proportion turntable at every size, so the arm meets the same groove everywhere */}
        <div data-record-player className="turntable relative" style={TURNTABLE_STYLE}>
          <div className="absolute left-0 top-0 h-[var(--record)] w-[var(--record)]">
            <VinylRecord isSpinning={isSpinning} />
          </div>

          <div
            className="mobile-tone-arm-fix absolute z-10 overflow-visible"
            style={ARM_AREA_STYLE}
          >
            <ToneArmContainer />
          </div>

          {/* Under the arm, pointing up at the needle. Desktop only: phones press Play. */}
          {isDesktop && (
            <div className="absolute top-full mt-1 w-56 translate-x-1/3" style={HINT_STYLE}>
              <NeedleHint isVisible={mode === "idle"} />
            </div>
          )}
        </div>

        <PlayerControls
          onStart={handleStart}
          onStop={stop}
          canStart={canStart}
          canStop={canStop}
        />
      </div>
    </main>
  );
}
