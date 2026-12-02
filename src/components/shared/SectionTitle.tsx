import React from "react";

interface SectionTitleProps {
  id: string;
  children: React.ReactNode;
  /** A short label before the title, in caps: "Side A", "Tracklist" */
  kicker?: string;
  /** Across from the title: a handwritten aside, or a quiet link */
  aside?: React.ReactNode;
}

/** A section's head row: kicker and title on one side, an aside across from it. */
export const SectionTitle = ({ id, children, kicker, aside }: SectionTitleProps) => (
  <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 sm:mb-7">
    <div className="flex items-baseline gap-4">
      {kicker && <span className="sa-kicker">{kicker}</span>}
      <h2 id={id} className="sa-h2">
        {children}
      </h2>
    </div>
    {aside}
  </div>
);
