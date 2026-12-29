"use client";

import { useState } from "react";
import { Menu } from "@/lib/icons";
import { useTaskStore } from "@/lib/stores/taskStore";
import { useSearchState } from "@/hooks/useSearchState";
import { SearchInput } from "./search/SearchInput";
import { SearchErrorDisplay } from "./search/SearchErrorDisplay";
import { SearchResultsSummary } from "./search/SearchResultsSummary";
import { SearchFilterPopover, ActiveFilterChip } from "./search/SearchFilterPopover";

interface SearchBarProps {
  isSidebarOpen?: boolean;
  onOpenSidebar?: () => void;
}

export function SearchBar({ isSidebarOpen = true, onOpenSidebar }: SearchBarProps) {
  const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false);
  const {
    searchValue,
    localFilters,
    filters,
    isSearching,
    error,
    tasks,
    filteredTasks,
    hasActiveFilters,
    hasLargeDataset,
    typingTimeoutRef,
    handleSearch,
    handleFilterChange,
    handleScopeToggle,
    handleClearFilters,
    handleSearchInputChange,
    handleClearSearchText,
    handleInputBlur,
    setIsUserTyping,
    setSearchValue,
    setFilters,
  } = useSearchState();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      setIsUserTyping(false);
      handleSearch();
    } else if (e.key === "Escape") {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      setIsUserTyping(false);
      setSearchValue("");
      handleClearFilters();
    }
  };

  const handleErrorClear = () => {
    setIsUserTyping(false);
    setSearchValue("");
    setFilters({ ...localFilters, search: "" });
    useTaskStore.getState().recoverFromSearchError();
  };

  const handleErrorRetry = () => {
    setIsUserTyping(false);
    useTaskStore.getState().setError(null);
    handleSearch();
  };

  const showInlineResults = Boolean(filters.search && !isSearching && !error);
  const showInlineChips = !isFilterPopoverOpen && Boolean(filters.status || filters.priority);
  const showStatusStrip = showInlineResults || showInlineChips;

  return (
    <div
      className="px-4 py-3.5 sm:px-6"
      style={{ borderBottom: "1px solid var(--hairline)", background: "var(--paper-0)" }}
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {!isSidebarOpen && onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            className="inline-flex h-[44px] w-[44px] md:h-9 md:w-9 items-center justify-center rounded-lg transition-colors flex-shrink-0 hover:bg-[var(--paper-1)]"
            style={{
              background: "var(--paper-card)",
              border: "1.5px solid var(--hairline-strong)",
              boxShadow: "var(--shadow-xs)",
              color: "var(--ink-2)",
            }}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <SearchInput
          searchValue={searchValue}
          isSearching={isSearching}
          error={error}
          filters={filters}
          hasLargeDataset={hasLargeDataset}
          tasksLength={tasks.length}
          onSearchChange={handleSearchInputChange}
          onClearSearch={handleClearSearchText}
          onKeyDown={handleKeyDown}
          onBlur={handleInputBlur}
        />

        <div className="hidden flex-1 sm:block" />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="hidden min-h-10 items-center rounded-lg px-3 text-xs font-semibold transition-colors hover:bg-[var(--paper-1)] sm:inline-flex"
            style={{
              background: "var(--paper-card)",
              border: "1.5px solid var(--hairline-strong)",
              color: "var(--ink-2)",
            }}
          >
            Clear all
          </button>
        )}

        <SearchFilterPopover
          filters={filters}
          localFilters={localFilters}
          hasActiveFilters={!!hasActiveFilters}
          onFilterChange={handleFilterChange}
          onScopeToggle={handleScopeToggle}
          onClearFilters={handleClearFilters}
          onOpenChange={setIsFilterPopoverOpen}
        />
      </div>

      {error && (
        <SearchErrorDisplay
          error={error}
          onClearSearch={handleErrorClear}
          onRetry={handleErrorRetry}
        />
      )}

      {showStatusStrip && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {showInlineResults && (
            <SearchResultsSummary
              resultsCount={filteredTasks.length}
              crossBoardSearch={filters.crossBoardSearch}
            />
          )}

          {showInlineChips && (
            <div className="flex flex-wrap items-center gap-1.5">
              {filters.status && (
                <ActiveFilterChip
                  label={`Status: ${filters.status}`}
                  onRemove={() => handleFilterChange("status", undefined)}
                />
              )}
              {filters.priority && (
                <ActiveFilterChip
                  label={`Priority: ${filters.priority}`}
                  onRemove={() => handleFilterChange("priority", undefined)}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
