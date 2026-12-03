import React from "react";
import VinylPattern from "./VinylPattern";

interface PressingPreviewProps {
  className?: string;
}

/**
 * The visit's pressing in miniature, for the now-spinning pill: its vinyl, pattern and
 * label colors, from the same CSS variables as the record (lib/pressings.ts). Too small
 * for real grooves, so two rings stand in for them.
 */
const PressingPreview = React.memo<PressingPreviewProps>(({ className = "" }) => (
  <span
    aria-hidden="true"
    className={`relative block overflow-hidden rounded-full ${className}`}
    style={{
      background:
        "radial-gradient(circle, var(--vinyl-disc-center) 0%, var(--vinyl-disc-edge) 100%)",
      // The rim, so a clear pressing still has an edge on the pill
      boxShadow: "inset 0 0 0 1px var(--vinyl-rim)",
    }}
  >
    <VinylPattern size="preview" />
    <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="var(--vinyl-groove-dark)" strokeWidth="4" opacity="0.6">
        <circle cx="100" cy="100" r="80" />
        <circle cx="100" cy="100" r="60" />
      </g>
      {/* The label, its printed ring, and the spindle hole onto the pill */}
      <circle cx="100" cy="100" r="36" fill="var(--label-paper-middle)" />
      <circle cx="100" cy="100" r="28" fill="none" stroke="var(--label-ink)" strokeWidth="3" opacity="0.6" />
      <circle cx="100" cy="100" r="7" fill="var(--sa-surface)" />
    </svg>
  </span>
));

PressingPreview.displayName = "PressingPreview";

export default PressingPreview;
