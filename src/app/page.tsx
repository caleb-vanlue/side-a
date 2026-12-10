"use client";

import type { CSSProperties } from "react";
import {
  PlayerControls,
  VinylRecord,
  ToneArmContainer,
} from "../components";
import { Navigation } from "../components/layout";
import NeedleHint from "../components/NeedleHint";
import useMediaQuery from "../hooks/useMediaQuery";
import { useRecordPlayer } from "../components/RecordPlayerContext";
import { TURNTABLE } from "../lib/recordGeometry";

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

// The hint hangs under the arm. From `lg` up it's aligned to the arm area's right
// edge, which hangs past the turntable's, and reads rightward from there. Smaller
// screens end at the arm, so there it's mirrored: the arrow's tip, HINT_ARROW_INSET
// from the hint's right edge, sits under the needle and the words run back left.
const HINT_ARROW_INSET = "10px";
const HINT_STYLE = {
  "--hint-right": `calc(var(--record) * ${
    TURNTABLE.width - TURNTABLE.arm.left - TURNTABLE.arm.width / 2
  } - ${HINT_ARROW_INSET})`,
  "--hint-right-lg": inRecords(TURNTABLE.width - TURNTABLE.arm.left - TURNTABLE.arm.width),
} as CSSProperties;

export default function HomePage() {
  const {
    mode,
    isSpinning,
    canStart,
    canStop,
    needleTaunt,
    play,
    stop,
  } = useRecordPlayer();

  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <main className="relative min-h-svh overflow-hidden">
      <div className="relative z-30">
        <Navigation />
      </div>

      <div
        className={`relative z-10 flex min-h-svh flex-col items-center justify-center p-4 ${
          isDesktop ? "py-24" : "pt-16"
        }`}
      >
        {/* Desktop pads the bottom like the top, so the hint under the arm keeps clear of the screen's edge */}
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

          {/* Under the arm, pointing up at the needle. Only where a mouse can
              drag it: on touch screens the arm doesn't move by hand. */}
          <div
            className="absolute hidden pointer-fine:block right-[var(--hint-right)] top-full mt-1 w-48 lg:right-[var(--hint-right-lg)] lg:w-56 lg:translate-x-1/3"
            style={HINT_STYLE}
          >
            <NeedleHint
              isVisible={mode === "idle" || needleTaunt === "thanks"}
              taunt={needleTaunt}
            />
          </div>
        </div>

        <PlayerControls
          onStart={play}
          onStop={stop}
          canStart={canStart}
          canStop={canStop}
        />
      </div>
    </main>
  );
}
