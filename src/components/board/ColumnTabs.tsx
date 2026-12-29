"use client";

import { Task } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ColumnTabsProps {
  activeColumn: Task['status'];
  onColumnChange: (column: Task['status']) => void;
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
}

const COLUMNS = [
  { id: 'todo' as const, label: 'To Do' },
  { id: 'in-progress' as const, label: 'In Progress' },
  { id: 'done' as const, label: 'Done' },
];

export function ColumnTabs({
  activeColumn,
  onColumnChange,
  todoCount,
  inProgressCount,
  doneCount,
}: ColumnTabsProps) {
  const getCount = (columnId: Task['status']) => {
    switch (columnId) {
      case 'todo': return todoCount;
      case 'in-progress': return inProgressCount;
      case 'done': return doneCount;
    }
  };

  // Visibility (mobile only) is owned by the parent in KanbanBoard; this
  // component is layout only.
  return (
    <div className="flex max-w-full gap-1.5 sm:gap-2 pb-1">
      {COLUMNS.map((column) => (
        <button
          key={column.id}
          onClick={() => onColumnChange(column.id)}
          aria-pressed={activeColumn === column.id}
          className={cn(
            "flex-1 min-h-[45px] min-w-0 px-1.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap border-[1.5px] text-center",
            activeColumn === column.id
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-[var(--paper-card)] text-[var(--ink-2)] border-[var(--hairline-strong)] hover:bg-[var(--paper-2)]"
          )}
        >
          {column.label}
          <span className="ml-1 sm:ml-1.5 font-mono text-[11px] opacity-80 font-normal tabular-nums">
            ({getCount(column.id)})
          </span>
        </button>
      ))}
    </div>
  );
}
