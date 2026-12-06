import { SortOption, SortOrder } from "./CollectionContext";

interface SortConfig {
  value: string;
  label: string;
  sort: SortOption;
  order: SortOrder;
}

interface CollectionControlsProps {
  sortValue: string;
  pageSize: number;
  totalItems: number;
  sortOptions: SortConfig[];
  pageSizeOptions: number[];
  onSortChange: (sortValue: string) => void;
  onPageSizeChange: (size: number) => void;
}

const FIELD_LABELS: Partial<Record<SortOption, string>> = {
  added: "Added",
  artist: "Artist",
  title: "Title",
  year: "Year",
  rating: "Rating",
};

const ORDER_WORDS: Record<SortOption, Record<SortOrder, string>> = {
  added: { desc: "newest first", asc: "oldest first" },
  artist: { asc: "A to Z", desc: "Z to A" },
  title: { asc: "A to Z", desc: "Z to A" },
  year: { desc: "newest first", asc: "oldest first" },
  rating: { desc: "highest first", asc: "lowest first" },
} as Record<SortOption, Record<SortOrder, string>>;

/**
 * Sort as choices, one per field. Pressing the chosen chip again flips its order,
 * so every option the old dropdown had is still one or two presses away.
 */
export default function CollectionControls({
  sortValue,
  pageSize,
  totalItems,
  sortOptions,
  pageSizeOptions,
  onSortChange,
  onPageSizeChange,
}: CollectionControlsProps) {
  const current = sortOptions.find((option) => option.value === sortValue);

  // One chip per field, in the options' order; its first option is its default order
  const fields = sortOptions.reduce<SortConfig[]>((acc, option) => {
    if (!acc.some((o) => o.sort === option.sort)) acc.push(option);
    return acc;
  }, []);

  const press = (field: SortConfig) => {
    if (current?.sort === field.sort) {
      const flipped = sortOptions.find(
        (o) => o.sort === field.sort && o.order !== current.order
      );
      if (flipped) onSortChange(flipped.value);
    } else {
      onSortChange(field.value);
    }
  };

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort">
        <span className="mr-1 text-sm text-muted">Sort</span>
        {fields.map((field) => {
          const isOn = current?.sort === field.sort;
          const order = isOn ? current.order : field.order;
          const words = ORDER_WORDS[field.sort]?.[order] ?? "";
          return (
            <button
              key={field.sort}
              type="button"
              className="sa-choice gap-1.5"
              aria-pressed={isOn}
              aria-label={`${FIELD_LABELS[field.sort] ?? field.label}, ${words}`}
              onClick={() => press(field)}
            >
              {FIELD_LABELS[field.sort] ?? field.label}
              {isOn && (
                <span aria-hidden="true" className="opacity-80">
                  {order === "asc" ? "↑" : "↓"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-muted">
          Show
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="sa-field min-h-9 cursor-pointer pr-2 text-sm"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        {totalItems > 0 && (
          <span className="text-sm tabular-nums text-muted">
            {totalItems.toLocaleString()} records
          </span>
        )}
      </div>
    </div>
  );
}
