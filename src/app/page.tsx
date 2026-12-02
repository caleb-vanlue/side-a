"use client";

import { useCallback } from "react";
import {
  PlayerControls,
  ProjectCard,
  VinylRecord,
  ToneArmContainer,
} from "../components";
import { Navigation } from "../components/layout";
import NeedleHint from "../components/NeedleHint";
import { useResponsiveVinyl } from "../hooks/useResponsiveVinyl";
import { useRecordPlayer } from "../components/RecordPlayerContext";

export default function HomePage() {
  const { mode, isPlaying, isSpinning, canStart, canStop, currentTrackIndex, play, stop } =
    useRecordPlayer();

  const { isDesktop, playingPosition, sizing } = useResponsiveVinyl();

  const handleStart = useCallback(
    () => play(playingPosition),
    [play, playingPosition]
  );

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
        <div
          data-record-player
          className={`relative flex items-center justify-center ${sizing.gap} ${sizing.offset}`}
          style={{
            transformStyle: "preserve-3d",
            perspective: "1000px",
            transform: "translateZ(0)",
          }}
        >
          <div className={`${sizing.record} relative flex-shrink-0`}>
            <VinylRecord isSpinning={isSpinning} />
          </div>

          <div
            className={`${sizing.toneArm} flex items-center relative z-10 overflow-visible mobile-tone-arm-fix flex-shrink-0`}
            style={{
              isolation: "isolate",
              transformStyle: "preserve-3d",
              transform: "translateZ(0.1px)",
            }}
          >
            <ToneArmContainer />
          </div>

          {/* Under the arm, pointing up at the needle. Desktop only: phones press Play. */}
          {isDesktop && (
            <div className="absolute right-0 top-full mt-1 w-56 translate-x-1/3">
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
