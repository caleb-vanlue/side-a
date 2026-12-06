import React from "react";

interface SectionTitleProps {
  id: string;
  children: React.ReactNode;
  /** Across from the title: a quiet link */
  aside?: React.ReactNode;
}

/** A section's head row: the title, and sometimes a quiet link across from it. */
export const SectionTitle = ({ id, children, aside }: SectionTitleProps) => (
  <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 sm:mb-7">
    <h2 id={id} className="sa-h2">
      {children}
    </h2>
    {aside}
  </div>
);
