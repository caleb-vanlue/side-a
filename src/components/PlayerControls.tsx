"use client";

import { useRecordPlayer } from "./RecordPlayerContext";

interface PlayerControlsProps {
  onStart: () => void;
  onStop: () => void;
  canStart: boolean;
  canStop: boolean;
}

/** The deck: a glass tray with Play, Stop and the volume. The two stay round, like a turntable's. */
export default function PlayerControls({
  onStart,
  onStop,
  canStart,
  canStop,
}: PlayerControlsProps) {
  const { volume, setVolume } = useRecordPlayer();

  return (
    <div
      data-record-player
      className="fixed bottom-6 left-4 z-50 lg:bottom-auto lg:left-auto lg:right-6 lg:top-1/2 lg:-translate-y-1/2"
    >
      <div className="flex flex-row items-center gap-3 sa-glass rounded-xl p-2.5 pb-3.5 lg:flex-col lg:gap-4 lg:px-3 lg:py-3.5">
        <button
          type="button"
          onClick={onStart}
          disabled={!canStart}
          className="sa-btn h-14 w-14 rounded-full p-0"
          aria-label="Play"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onStop}
          disabled={!canStop}
          className="sa-btn sa-btn-soft h-14 w-14 rounded-full p-0"
          aria-label="Stop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="5" y="5" width="14" height="14" rx="2.5" />
          </svg>
        </button>

        <label className="hidden flex-col items-center gap-2 py-1 lg:flex">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--sa-muted)"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 9v6h4l5 4V5L8 9z" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7" />
          </svg>
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="h-24 w-6 cursor-pointer accent-[var(--sa-accent)] [direction:rtl] [writing-mode:vertical-lr]"
          />
        </label>
      </div>
    </div>
  );
}
