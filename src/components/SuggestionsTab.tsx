"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import ReleaseGrid from "./ReleaseGrid";
import Button from "./Button";
import CollectionControls from "./CollectionControls";
import { COLLECTION_SORT_OPTIONS, PAGE_SIZE_OPTIONS } from "./CollectionContext";
import { fetchJson } from "@/lib/apiClient";

interface Release {
  id: number;
  title: string;
  year: number;
  thumb: string;
  cover_image: string;
  artists: Array<{ name: string; anv: string }>;
  labels: Array<{ name: string; catno: string }>;
  formats: Array<{
    name: string;
    qty: string;
    descriptions: string[];
    text?: string;
  }>;
  genres: string[];
  styles: string[];
}

interface SearchResult {
  id: number;
  title: string;
  year: number;
  thumb: string;
  cover_image: string;
  artists: Array<{ name: string; anv: string }>;
  labels: Array<{ name: string; catno: string }>;
  formats: Array<{
    name: string;
    qty: string;
    descriptions: string[];
    text?: string;
  }>;
  genres: string[];
  styles: string[];
}

interface SuggestedItem {
  id: number;
  instance_id?: number;
  rating: number;
  notes: string;
  basic_information: Release;
}

interface SuggestionsResponse {
  releases?: SuggestedItem[];
  pagination?: { pages: number; items: number };
}

export default function SuggestionsTab() {
  const [suggestions, setSuggestions] = useState<SuggestedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [sortValue, setSortValue] = useState("added_desc");
  
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [suggestingId, setSuggestingId] = useState<number | null>(null);

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const offset = (page - 1) * pageSize;
      const sortOption = COLLECTION_SORT_OPTIONS.find(opt => opt.value === sortValue);
      // Map the option's field ("artist"), not its value ("artist_asc"), or every sort but
      // date added falls back to date added.
      const sortBy = mapSortField(sortOption?.sort ?? "added");
      // Flip sort order for year sorting to match expected behavior
      const sortOrder = sortOption?.sort === "year" 
        ? (sortOption.order === "desc" ? "asc" : "desc")
        : sortOption?.order || "desc";
      
      const data = await fetchJson<SuggestionsResponse>(
        `/api/discogs/suggestions?limit=${pageSize}&offset=${offset}&sort_by=${sortBy}&sort_order=${sortOrder}`
      );
      setSuggestions(data.releases || []);
      setTotalPages(data.pagination?.pages || 1);
      setTotalItems(data.pagination?.items || 0);
    } catch (err) {
      console.error("Suggestions fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch suggestions");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortValue]);

  const searchReleases = async () => {
    if (!searchQuery.trim()) return;
    
    setSearchLoading(true);
    setSearchError(null);
    
    try {
      const data = await fetchJson<{ results?: SearchResult[] }>(
        `/api/discogs/search?q=${encodeURIComponent(searchQuery)}&type=release`
      );
      setSearchResults(data.results || []);
    } catch (err) {
      console.error("Search error:", err);
      setSearchError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setSearchLoading(false);
    }
  };

  const suggestRelease = async (releaseId: number) => {
    setSuggestingId(releaseId);
    try {
      // Not idempotent, so no automatic retries.
      await fetchJson(
        "/api/discogs/suggest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ releaseId }),
        },
        { attempts: 1 }
      );
      
      // Refresh suggestions list
      await fetchSuggestions();
      
      // Show success toast
      toast.success("Album suggested! Thanks for the recommendation! :)");
      
      // Close search and clear results
      setShowSearch(false);
      setSearchQuery("");
      setSearchResults([]);
    } catch (err) {
      console.error("Failed to suggest release:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to suggest release"
      );
    } finally {
      setSuggestingId(null);
    }
  };

  const handleSortChange = (newSortValue: string) => {
    setSortValue(newSortValue);
    setPage(1);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchReleases();
  };

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  const mapSortField = (sort: string): string => {
    const sortMappings: Record<string, string> = {
      added: "dateAdded",
      artist: "primaryArtist",
      title: "title",
      year: "year",
      rating: "dateAdded",
      genre: "primaryGenre",
      format: "primaryFormat",
    };
    return sortMappings[sort] || "dateAdded";
  };

  return (
    <div className="relative">
      <div className="mb-6">
        <CollectionControls
          sortValue={sortValue}
          pageSize={pageSize}
          totalItems={totalItems}
          sortOptions={COLLECTION_SORT_OPTIONS}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onSortChange={handleSortChange}
          onPageSizeChange={handlePageSizeChange}
        />
        
        <div className="mt-4">
          {!showSearch ? (
            <div className="flex flex-wrap items-center gap-4">
              <Button onClick={() => setShowSearch(true)}>Suggest a record</Button>
              <p className="sa-aside text-xl">I&rsquo;ll give it a spin.</p>
            </div>
          ) : (
            <div className="sa-card p-4 sm:p-6">
              <form onSubmit={handleSearchSubmit} className="mb-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Album or artist"
                    aria-label="Search Discogs for a record to suggest"
                    className="sa-field flex-1 bg-ground"
                    autoFocus
                  />
                  <div className="flex gap-2 sm:gap-3">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={searchLoading || !searchQuery.trim()}
                      className="flex-1 sm:flex-none"
                    >
                      {searchLoading ? "Searching" : "Search"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSearch(false);
                        setSearchQuery("");
                        setSearchResults([]);
                      }}
                      className="sa-quiet px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
              
              {searchError && (
                <p className="mb-4 text-sm">The search didn&rsquo;t work: {searchError}</p>
              )}
              
              {searchResults.length > 0 && (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {searchResults.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-start gap-3 rounded-lg bg-[var(--sa-glass)] p-3 shadow-[inset_0_0_0_1px_var(--sa-glass-ring)] sm:gap-4"
                    >
                      <Image
                        src={result.thumb || "/record.png"}
                        alt={result.title}
                        width={64}
                        height={64}
                        className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-md flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/record.png";
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm sm:text-base line-clamp-2 leading-tight">
                          {result.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-muted line-clamp-1 mt-1">
                          {result.artists?.map(artist => artist.name).join(", ")}
                        </p>
                        <p className="text-xs sm:text-sm text-muted mt-0.5">{result.year}</p>
                      </div>
                      <Button
                        variant="soft"
                        size="sm"
                        onClick={() => suggestRelease(result.id)}
                        disabled={suggestingId !== null}
                        aria-label={`Suggest ${result.title}`}
                        className="mt-1 flex-shrink-0 self-start"
                      >
                        {suggestingId !== null ? (
                          suggestingId === result.id ? (
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                          ) : (
                            <div className="h-4 w-4"></div>
                          )
                        ) : (
                          "Suggest"
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ReleaseGrid
        releases={suggestions}
        loading={loading}
        error={error}
        currentPage={page}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setPage}
        onRetry={fetchSuggestions}
        showRating={false}
      />
    </div>
  );
}