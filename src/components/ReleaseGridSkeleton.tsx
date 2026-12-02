interface ReleaseGridSkeletonProps {
  pageSize: number;
}

/**
 * Blank record cards in the grid's shape. They fade in only after 150 ms, so a fast load
 * never flashes them, and shimmer by transform (not at all with reduced motion).
 */
export default function ReleaseGridSkeleton({ pageSize }: ReleaseGridSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading records"
      className="motion-safe:animate-[sa-fade-in_200ms_ease-out_150ms_both]"
    >
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4" aria-hidden="true">
        {Array.from({ length: pageSize }, (_, index) => (
          <li key={index} className="sa-card overflow-hidden">
            <div className="relative aspect-square overflow-hidden bg-line">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--sa-wash)] to-transparent motion-safe:animate-[sa-shimmer_1.5s_ease-in-out_infinite]" />
            </div>
            <div className="flex flex-col gap-2 px-[18px] pb-5 pt-4">
              <div className="h-4 w-4/5 rounded-full bg-line" />
              <div className="h-3 w-1/2 rounded-full bg-line" />
              <div className="h-5 w-2/5 rounded-full bg-line" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
