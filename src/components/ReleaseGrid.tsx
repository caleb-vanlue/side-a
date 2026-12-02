import {
  TbChevronLeft,
  TbChevronRight,
  TbChevronsLeft,
  TbChevronsRight,
} from "react-icons/tb";
import Button from "./Button";
import { Release, useCollection } from "./CollectionContext";
import ReleaseGridSkeleton from "./ReleaseGridSkeleton";
import LazyImage from "./LazyImage";

interface ReleaseGridProps {
  releases: Release[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  showRating?: boolean;
}

// A swatch for the vinyl's color, from the words Discogs uses. The first match wins;
// anything else (splatter, marble, "Innie Edition") gets no swatch, only its words.
const VINYL_SWATCHES: [RegExp, string][] = [
  [/ketchup/i, "#d8452e"],
  [/mustard|yellow/i, "#e8c547"],
  [/relish|green/i, "#3f9b5a"],
  [/blue/i, "#5b8fd6"],
  [/red/i, "#c0392b"],
  [/orange/i, "#e67e22"],
  [/pink/i, "#e889a8"],
  [/purple|violet/i, "#8e5cc4"],
  [/gold/i, "#c9a227"],
  [/silver|gr[ae]y/i, "#a0a0a0"],
  [/clear|transparent/i, "#cfd6dc"],
  [/white|cream/i, "#f4f1ea"],
  [/black/i, "#111111"],
];

function swatchFor(color: string): string | null {
  return VINYL_SWATCHES.find(([pattern]) => pattern.test(color))?.[1] ?? null;
}

// Vinyl is the default, so a single LP says nothing; anything else names its format
function formatLabel(release: Release): string | null {
  const format = release.basic_information.formats?.[0];
  if (!format) return null;
  const qty = Number(format.qty) || 1;
  const isVinyl = format.name === "Vinyl";
  if (qty > 1) return isVinyl ? `${qty} LP` : `${qty} ${format.name}`;
  return isVinyl ? null : format.name;
}

const pageButton =
  "sa-icon-btn h-10 w-10 disabled:opacity-40";

export default function ReleaseGrid({
  releases,
  loading,
  error,
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onRetry,
  showRating = true,
}: ReleaseGridProps) {
  const { formatArtists, getVinylColor } = useCollection();

  if (loading) {
    return <ReleaseGridSkeleton pageSize={pageSize} />;
  }

  if (error) {
    return (
      <div className="sa-card flex flex-col items-center gap-4 px-6 py-12 text-center">
        <p className="font-semibold">The records didn&rsquo;t load.</p>
        <p className="max-w-md text-sm text-muted">{error}</p>
        <Button variant="soft" onClick={() => onRetry()}>
          Try again
        </Button>
      </div>
    );
  }

  if (releases.length === 0) {
    return <p className="py-12 text-center text-muted">Nothing here yet.</p>;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {releases.map((release) => {
          const info = release.basic_information;
          const vinylColor = getVinylColor(info.formats);
          const swatch = vinylColor ? swatchFor(vinylColor) : null;
          const lps = formatLabel(release);
          const artists = formatArtists(info.artists);
          const note =
            typeof release.notes === "string"
              ? release.notes.trim()
              : (release.notes ?? []).map((field) => field.value).join(" ").trim();

          return (
            <li key={release.id}>
              <a
                href={`https://www.discogs.com/release/${info.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sa-card group flex h-full flex-col overflow-hidden no-underline transition-transform duration-150 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="relative aspect-square overflow-hidden">
                  {info.cover_image ? (
                    <LazyImage
                      src={info.cover_image}
                      alt={`Cover of ${info.title} by ${artists}`}
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
                    />
                  ) : (
                    <div className="h-full w-full bg-line" aria-hidden="true" />
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2 px-4 pb-5 pt-4 sm:px-[18px]">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug sm:text-[17px]">
                      {info.title}
                    </h3>
                    <p className="truncate text-sm text-muted">
                      {artists}
                      {info.year ? `, ${info.year}` : ""}
                    </p>
                  </div>

                  {(vinylColor || lps || (showRating && release.rating > 0)) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(vinylColor || lps) && (
                        <span className="inline-flex min-h-6 items-center gap-1.5 rounded-xl bg-line px-2.5 py-1 text-xs font-semibold leading-tight">
                          {swatch && (
                            <i
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(127,127,127,0.4)]"
                              style={{ background: swatch }}
                            />
                          )}
                          {[vinylColor, lps].filter(Boolean).join(", ")}
                        </span>
                      )}
                      {showRating && release.rating > 0 && (
                        <span
                          className="text-[13px] tracking-[2px] text-accent"
                          role="img"
                          aria-label={`Rated ${release.rating} of 5`}
                        >
                          {"★".repeat(release.rating)}
                          {"☆".repeat(Math.max(0, 5 - release.rating))}
                        </span>
                      )}
                    </div>
                  )}

                  {note && (
                    <p className="sa-hand mt-1 text-[19px] leading-snug text-accent">{note}</p>
                  )}
                </div>
              </a>
            </li>
          );
        })}
      </ul>

      {totalPages > 1 && (
        <nav aria-label="Pages of records" className="mt-10 flex flex-col items-center gap-3">
          <p className="text-sm tabular-nums text-muted">
            {startItem.toLocaleString()} to {endItem.toLocaleString()} of{" "}
            {totalItems.toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              aria-label="First page"
              className={pageButton}
            >
              <TbChevronsLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className={pageButton}
            >
              <TbChevronLeft size={18} aria-hidden="true" />
            </button>
            <span className="px-4 text-sm font-semibold tabular-nums">
              {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className={pageButton}
            >
              <TbChevronRight size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Last page"
              className={pageButton}
            >
              <TbChevronsRight size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-muted">Updated daily</p>
        </nav>
      )}
    </>
  );
}
