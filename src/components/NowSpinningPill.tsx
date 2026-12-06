"use client";

import { TRACKS } from "../lib/tracks";
import PressingPreview from "./PressingPreview";
import { useRecordPlayer } from "./RecordPlayerContext";

interface NowSpinningPillProps {
  /**
   * "header" sits beside the menu from `sm` up. A phone's header has no room for
   * it next to the name, so there it docks at the bottom of the screen instead.
   */
  placement: "header" | "dock";
}

/**
 * While a record plays, every page shows what's on and a way to stop it.
 * Home has the record itself, so the header leaves this off there.
 */
export default function NowSpinningPill({ placement }: NowSpinningPillProps) {
  const { hasTrack, currentTrackIndex, stop, canStop } = useRecordPlayer();
  if (!hasTrack) return null;

  const track = TRACKS[currentTrackIndex];

  const pill = (
    <div
      className={`sa-glass h-11 items-center gap-2.5 pl-2 pr-1.5 text-sm font-semibold ${
        placement === "header" ? "hidden max-w-[min(18rem,52vw)] sm:flex" : "flex w-full"
      }`}
      role="status"
    >
      {/* The pressing on the platter, turning; drawn once, then only rotated */}
      <PressingPreview className="h-7 w-7 shrink-0 will-change-transform motion-safe:animate-[spin_1.8s_linear_infinite]" />
      <span className="min-w-0 flex-1 truncate">
        <span className="text-muted">A{currentTrackIndex + 1}</span>{" "}
        {track?.title}
      </span>
      <button
        type="button"
        onClick={stop}
        disabled={!canStop}
        aria-label="Stop the record"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--sa-wash)] text-ink transition-transform duration-200 active:scale-95"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      </button>
    </div>
  );

  if (placement === "header") return pill;

  // Clear of the screen's edge and the home indicator; globals.css pads the page under it
  return (
    <div
      data-now-spinning-dock
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:hidden"
    >
      {pill}
    </div>
  );
}
