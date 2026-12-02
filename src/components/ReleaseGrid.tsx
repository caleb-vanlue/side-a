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

/** The rating as five small stars, the unearned ones faint */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Rated ${rating} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          width="13"
          height="13"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={i < rating ? "text-accent" : "text-ink/20"}
          fill="currentColor"
        >
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
        </svg>
      ))}
    </span>
  );
}

/**
 * The pressing's color as a tiny record: the swatch with a label and a spindle hole.
 * A color with no swatch (splatter, marble) gets an outline, so it never claims black.
 */
function Disc({ color }: { color: string | null }) {
  return (
    <span
      aria-hidden="true"
      className="mt-[3px] h-3 w-3 shrink-0 rounded-full"
      style={
        color
          ? {
              background: `radial-gradient(circle, var(--sa-surface) 0 14%, ${color} 16% 100%)`,
              boxShadow: "inset 0 0 0 1px rgba(127,127,127,0.6)",
            }
          : { boxShadow: "inset 0 0 0 1.5px var(--sa-muted)" }
      }
    />
  );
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
          const pressing = [vinylColor, lps].filter(Boolean).join(", ");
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
                  {/* Room for a two-line title, so the stars sit at the same height across a row */}
                  <div className="flex min-h-[66px] flex-col gap-0.5 sm:min-h-[69px]">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug sm:text-[17px]">
                      {info.title}
                    </h3>
                    <p className="truncate text-sm text-muted">
                      {artists}
                      {info.year ? `, ${info.year}` : ""}
                    </p>
                  </div>

                  {showRating && release.rating > 0 && <Stars rating={release.rating} />}

                  {pressing && (
                    <p
                      className="flex items-start gap-2 text-[13px] font-medium leading-snug text-muted"
                      title={pressing}
                    >
                      {/* No color named means a standard black pressing */}
                      <Disc color={vinylColor ? swatch : "#1b1c1f"} />
                      <span className="line-clamp-2 min-w-0">{pressing}</span>
                    </p>
                  )}

                  {note && (
                    <p className="sa-hand mt-1 text-base leading-snug text-accent sm:text-[17px]">{note}</p>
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
