export const Section = ({
  children,
  className = "",
  labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  /** The id of the section's heading */
  labelledBy?: string;
}) => (
  <section aria-labelledby={labelledBy} className={`pt-[72px] lg:pt-32 ${className}`}>
    {children}
  </section>
);
