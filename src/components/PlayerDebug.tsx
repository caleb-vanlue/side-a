"use client";

import { useEffect, useRef } from "react";
import { useRecordPlayer } from "./RecordPlayerContext";
import { getAudioEngine } from "../lib/audio/AudioEngine";
import {
  angleForSideTime,
  radiusForAngle,
  radiusForSideTime,
} from "../lib/recordGeometry";
import { TRACKS, toSideTime } from "../lib/tracks";

/**
 * Development only, with ?debug=player: what the audio is doing next to where
 * the needle is drawn, to check the arm matches what's heard at every size.
 * Written straight into the DOM each frame, so it never re-renders anything.
 */
export default function PlayerDebug() {
  const { mode, audioStatus, armRotation } = useRecordPlayer();
  const outputRef = useRef<HTMLPreElement>(null);
  const labelRef = useRef("");

  useEffect(() => {
    labelRef.current = `mode ${mode} · audio ${audioStatus}`;
  }, [mode, audioStatus]);

  useEffect(() => {
    const output = outputRef.current;
    if (!output) return;
    if (new URLSearchParams(window.location.search).get("debug") !== "player") return;
    output.hidden = false;

    let frameId = 0;
    const update = () => {
      const position = getAudioEngine().position();
      const sideTime = toSideTime(position);
      const angle = armRotation.get();
      const expected = angleForSideTime(sideTime);
      output.textContent = [
        labelRef.current,
        `A${position.trackIndex + 1} ${TRACKS[position.trackIndex].title}`,
        `track ${position.position.toFixed(2)}s · side ${sideTime.toFixed(2)}s`,
        `arm ${angle.toFixed(3)}° · audio wants ${expected.toFixed(3)}° · Δ ${(angle - expected).toFixed(3)}°`,
        `needle r ${radiusForAngle(angle).toFixed(4)} · groove r ${radiusForSideTime(sideTime).toFixed(4)}`,
      ].join("\n");
      frameId = requestAnimationFrame(update);
    };
    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [armRotation]);

  return (
    <pre
      ref={outputRef}
      hidden
      data-player-debug
      className="pointer-events-none fixed right-2 top-2 z-[100] rounded-lg bg-black/80 p-2 font-mono text-[11px] leading-snug text-green-300"
    />
  );
}
