"use client";

import { ChevronLeft, X } from "@/lib/icons";
import { Logo } from "@/components/Logo";

interface SidebarHeaderProps {
  onToggle: () => void;
}

export function SidebarHeader({ onToggle }: SidebarHeaderProps) {
  return (
    <div className="px-5 pt-[18px] pb-[18px] relative z-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size={28} />
          <span
            className="font-serif text-[22px] leading-none"
            style={{ letterSpacing: "-0.02em", color: "var(--ink-1)" }}
          >
            Cascade
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="hidden md:inline-flex h-[28px] w-[28px] items-center justify-center rounded-md transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink-1)]"
            style={{
              border: "1.5px solid var(--hairline-strong)",
              color: "var(--ink-3)",
              background: "transparent",
            }}
          >
            <ChevronLeft className="h-[14px] w-[14px]" />
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-label="Close sidebar"
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-md transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink-1)]"
            style={{
              border: "1.5px solid var(--hairline-strong)",
              color: "var(--ink-2)",
              background: "var(--paper-card)",
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
