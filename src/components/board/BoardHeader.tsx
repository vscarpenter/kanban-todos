"use client";

import { useMemo } from "react";
import { Plus } from "@/lib/icons";
import { Board, Task } from "@/lib/types";
import { getBoardIcon, getDotCssVar } from "@/lib/utils/boardIcons";

interface BoardHeaderProps {
  board: Board | null;
  isCrossBoardSearch: boolean;
  searchQuery: string;
  boardGroupsCount: number;
  tasks?: Task[];
  onCreateTask: () => void;
}

const EMPTY_TASKS: Task[] = [];

export function BoardHeader({
  board,
  isCrossBoardSearch,
  searchQuery,
  boardGroupsCount,
  tasks = EMPTY_TASKS,
  onCreateTask,
}: BoardHeaderProps) {
  const openTaskCount = useMemo(
    () => tasks.filter((t) => t.status !== "done").length,
    [tasks]
  );

  // `getBoardIcon` is a referentially stable lookup — same key returns the same lucide component.
  const Icon = board ? getBoardIcon(board.iconKey) : null;
  const dotColor = board ? getDotCssVar(board.dotColor) : "var(--accent-500)";

  return (
    <div
      className="px-4 pt-5 pb-4 board-animate-in sm:px-6 sm:pt-7 sm:pb-5 lg:px-8"
      style={{ background: "var(--paper-0)" }}
    >
      <div className="flex items-start justify-between gap-3 sm:gap-6">
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          {Icon && !isCrossBoardSearch && (
            <div
              className="relative flex-shrink-0 flex items-center justify-center rounded-[10px] h-10 w-10 sm:h-11 sm:w-11"
              style={{
                background: "var(--paper-card)",
                border: "1.5px solid var(--hairline-strong)",
                boxShadow: "var(--shadow-xs)",
                color: "var(--ink-2)",
              }}
            >
              {/* eslint-disable-next-line react-hooks/static-components */}
              <Icon size={20} strokeWidth={1.8} />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: dotColor,
                  boxShadow: "0 0 0 2px var(--paper-0)",
                }}
              />
            </div>
          )}

          <div className="min-w-0">
            {isCrossBoardSearch ? (
              <>
                <h1
                  className="font-serif text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px] lg:text-[36px] lg:leading-[40px]"
                  style={{
                    fontWeight: 400,
                    letterSpacing: "-0.02em",
                    color: "var(--ink-1)",
                  }}
                >
                  Cross-board search
                  <span style={{ color: "var(--accent-500)" }}>.</span>
                </h1>
                <p
                  className="mt-1.5 sm:mt-2"
                  style={{ fontSize: "13px", color: "var(--ink-3)" }}
                >
                  Showing results from{" "}
                  <span className="font-mono" style={{ fontFeatureSettings: '"tnum"' }}>
                    {boardGroupsCount}
                  </span>{" "}
                  board{boardGroupsCount !== 1 ? "s" : ""}
                  {searchQuery && (
                    <>
                      {" · "}for &ldquo;<span style={{ color: "var(--ink-1)" }}>{searchQuery}</span>&rdquo;
                    </>
                  )}
                </p>
              </>
            ) : board ? (
              <>
                <h1
                  className="font-serif text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px] lg:text-[36px] lg:leading-[40px] line-clamp-2 sm:line-clamp-none sm:truncate"
                  style={{
                    fontWeight: 400,
                    letterSpacing: "-0.02em",
                    color: "var(--ink-1)",
                  }}
                >
                  {board.name}
                  <span style={{ color: "var(--accent-500)" }}>.</span>
                </h1>
                <p
                  className="mt-1 sm:mt-2 leading-snug line-clamp-2 sm:truncate"
                  style={{ fontSize: "13px", color: "var(--ink-3)" }}
                >
                  {board.description ? (
                    <>
                      {board.description}
                      <span className="mx-1.5" style={{ color: "var(--ink-4)" }}>·</span>
                    </>
                  ) : null}
                  <span className="font-mono" style={{ fontFeatureSettings: '"tnum"' }}>
                    {openTaskCount}
                  </span>{" "}
                  open task{openTaskCount !== 1 ? "s" : ""}
                </p>
              </>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateTask}
          disabled={isCrossBoardSearch}
          className="inline-flex min-h-[45px] items-center gap-2 rounded-lg px-3.5 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          style={{
            background: "var(--accent-500)",
            color: "var(--accent-ink)",
            border: "1px solid var(--accent-600)",
            boxShadow: "var(--shadow-sm)",
            fontSize: "12.5px",
            fontWeight: 600,
          }}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          New Task
        </button>
      </div>
    </div>
  );
}
