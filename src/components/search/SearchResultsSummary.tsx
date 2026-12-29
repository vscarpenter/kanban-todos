"use client";

interface SearchResultsSummaryProps {
  resultsCount: number;
  crossBoardSearch: boolean;
}

/**
 * Displays search results count summary
 */
export function SearchResultsSummary({
  resultsCount,
  crossBoardSearch
}: SearchResultsSummaryProps) {
  return (
    <div
      id="search-results"
      className="font-mono text-[11.5px] leading-snug"
      style={{
        color: "var(--ink-3)",
        fontFeatureSettings: '"tnum"',
      }}
      role="status"
      aria-live="polite"
    >
      Found {resultsCount} task{resultsCount !== 1 ? 's' : ''}
      {crossBoardSearch ? ' across all boards' : ' in current board'}
    </div>
  );
}
