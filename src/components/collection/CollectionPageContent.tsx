"use client";

import { useState, useEffect } from "react";
import CollectionLayout from "../CollectionLayout";
import ReleaseGrid from "../ReleaseGrid";
import CollectionControls from "../CollectionControls";
import SuggestionsTab from "../SuggestionsTab";
import {
  COLLECTION_SORT_OPTIONS,
  CollectionProvider,
  PAGE_SIZE_OPTIONS,
  useCollection,
  WANTLIST_SORT_OPTIONS,
} from "../CollectionContext";

function CollectionTabs() {
  const [activeTab, setActiveTab] = useState<
    "collection" | "wantlist" | "suggestions"
  >("collection");

  const {
    collection,
    wantlist,
    loadingCollection,
    loadingWantlist,
    collectionError,
    wantlistError,
    collectionPage,
    collectionTotalPages,
    collectionPageSize,
    collectionTotalItems,
    wantlistPage,
    wantlistTotalPages,
    wantlistPageSize,
    wantlistTotalItems,
    collectionSortValue,
    wantlistSortValue,
    setCollectionPage,
    setWantlistPage,
    fetchCollection,
    fetchWantlist,
    handleCollectionSortChange,
    handleWantlistSortChange,
    setCollectionPageSize,
    setWantlistPageSize,
  } = useCollection();

  useEffect(() => {
    fetchCollection();
  }, [
    collectionPage,
    collectionSortValue,
    collectionPageSize,
    fetchCollection,
  ]);

  useEffect(() => {
    if (activeTab === "wantlist") {
      fetchWantlist();
    }
  }, [
    activeTab,
    wantlistPage,
    wantlistSortValue,
    wantlistPageSize,
    fetchWantlist,
  ]);

  const tabs = [
    { id: "collection", label: "Collection", count: collectionTotalItems },
    { id: "wantlist", label: "Wantlist", count: wantlistTotalItems },
    { id: "suggestions", label: "Suggestions", count: 0 },
  ] as const;

  return (
    <>
      <div className="mb-6 overflow-x-auto">
        <div className="sa-seg" role="tablist" aria-label="Which records">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls="records-panel"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="text-[13px] tabular-nums text-muted">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div id="records-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === "collection" ? (
          <div>
            <CollectionControls
              sortValue={collectionSortValue}
              pageSize={collectionPageSize}
              totalItems={collectionTotalItems}
              sortOptions={COLLECTION_SORT_OPTIONS}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              onSortChange={handleCollectionSortChange}
              onPageSizeChange={setCollectionPageSize}
            />
            <ReleaseGrid
              releases={collection}
              loading={loadingCollection}
              error={collectionError}
              currentPage={collectionPage}
              totalPages={collectionTotalPages}
              pageSize={collectionPageSize}
              totalItems={collectionTotalItems}
              onPageChange={setCollectionPage}
              onRetry={fetchCollection}
              showRating={true}
            />
          </div>
        ) : activeTab === "wantlist" ? (
          <div>
            <CollectionControls
              sortValue={wantlistSortValue}
              pageSize={wantlistPageSize}
              totalItems={wantlistTotalItems}
              sortOptions={WANTLIST_SORT_OPTIONS}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              onSortChange={handleWantlistSortChange}
              onPageSizeChange={setWantlistPageSize}
            />
            <ReleaseGrid
              releases={wantlist}
              loading={loadingWantlist}
              error={wantlistError}
              currentPage={wantlistPage}
              totalPages={wantlistTotalPages}
              pageSize={wantlistPageSize}
              totalItems={wantlistTotalItems}
              onPageChange={setWantlistPage}
              onRetry={fetchWantlist}
              showRating={false}
            />
          </div>
        ) : (
          <SuggestionsTab />
        )}
      </div>
    </>
  );
}

export default function CollectionPageContent() {
  return (
    <CollectionProvider>
      <CollectionLayout
        title="My Records"
        aside="you can learn a lot about someone from what they listen to."
      >
        <CollectionTabs />
      </CollectionLayout>
    </CollectionProvider>
  );
}