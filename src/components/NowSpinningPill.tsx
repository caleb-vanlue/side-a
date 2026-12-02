"use client";

import { TRACKS } from "../lib/tracks";
import { useRecordPlayer } from "./RecordPlayerContext";

/**
 * While a record plays, every page shows what's on and a way to stop it.
 * Home has the record itself, so the header leaves this off there.
 */
export default function NowSpinningPill() {
  const { isPlaying, currentTrackIndex, stop, canStop } = useRecordPlayer();
  if (!isPlaying) return null;

  const track = TRACKS[currentTrackIndex];

  return (
    <div
      className="flex h-11 max-w-[min(18rem,52vw)] items-center gap-2.5 rounded-full bg-surface pl-2 pr-1.5 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--sa-line)]"
      role="status"
    >
      <span
        aria-hidden="true"
        className="h-7 w-7 shrink-0 rounded-full motion-safe:animate-[spin_1.8s_linear_infinite]"
        style={{
          background:
            "radial-gradient(circle, #f1e8d0 0 8%, #1c3459 9% 34%, #111 35% 100%)",
        }}
      />
      <span className="min-w-0 truncate">
        <span className="text-muted">A{currentTrackIndex + 1}</span>{" "}
        {track?.title}
      </span>
      <button
        type="button"
        onClick={stop}
        disabled={!canStop}
        aria-label="Stop the record"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-line text-ink transition-transform duration-200 active:scale-95"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      </button>
    </div>
  );
}
