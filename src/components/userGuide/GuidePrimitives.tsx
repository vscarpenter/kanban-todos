"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Info, Lightbulb, Shield } from "lucide-react";

type CalloutTone = "privacy" | "info" | "tip" | "warn";

const TONE_STYLES: Record<
  CalloutTone,
  { background: string; border: string; iconColor: string; Icon: typeof Shield }
> = {
  privacy: {
    background: "var(--ok-50)",
    border: "var(--ok-200)",
    iconColor: "var(--ok-700)",
    Icon: Shield,
  },
  info: {
    background: "var(--info-50)",
    border: "var(--info-200)",
    iconColor: "var(--info-500)",
    Icon: Info,
  },
  tip: {
    background: "var(--accent-tint)",
    border: "var(--accent-strong-border)",
    iconColor: "var(--accent)",
    Icon: Lightbulb,
  },
  warn: {
    background: "var(--warn-50)",
    border: "var(--warn-200)",
    iconColor: "var(--warn-700)",
    Icon: AlertTriangle,
  },
};

/**
 * Full-bordered Inkwell callout panel (no single-sided bars) with high-contrast copy.
 */
export function GuideCallout({
  tone,
  title,
  children,
}: {
  tone: CalloutTone;
  title: string;
  children: ReactNode;
}) {
  const { background, border, iconColor, Icon } = TONE_STYLES[tone];

  return (
    <div
      className="flex items-start gap-3 rounded-[10px] px-4 py-3.5"
      style={{
        background,
        border: `1.5px solid ${border}`,
      }}
    >
      <Icon
        className="mt-0.5 h-4 w-4 flex-shrink-0"
        style={{ color: iconColor }}
        aria-hidden="true"
      />
      <div className="min-w-0 text-sm leading-[1.55]" style={{ color: "var(--ink-2)" }}>
        <span className="font-semibold" style={{ color: "var(--ink-1)" }}>
          {title}:{" "}
        </span>
        {children}
      </div>
    </div>
  );
}

/**
 * Calm chapter section wrapper using platform sans h4 below the chapter serif h3.
 */
export function GuideSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2.5">
      <h4
        className="font-sans text-sm font-semibold tracking-[-0.005em]"
        style={{ color: "var(--ink-1)" }}
      >
        {title}
      </h4>
      {children}
    </section>
  );
}

export interface GuideRowItem {
  title: string;
  detail: string;
  icon?: ReactNode;
}

/**
 * Single ruled list container avoiding stacked nested boxes for sequential or grouped items.
 */
export function GuideList({
  items,
  numbered = false,
}: {
  items: GuideRowItem[];
  numbered?: boolean;
}) {
  return (
    <div
      className="divide-y rounded-[12px]"
      style={{
        background: "var(--paper-1)",
        border: "1.5px solid var(--hairline-strong)",
        borderColor: "var(--hairline-strong)",
      }}
    >
      {items.map((item, idx) => (
        <div
          key={item.title}
          className="flex items-start gap-3 px-4 py-3"
          style={{ borderColor: "var(--hairline)" }}
        >
          {numbered ? (
            <span
              className="font-mono mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums"
              style={{
                background: "var(--paper-card)",
                border: "1.5px solid var(--hairline-strong)",
                color: "var(--accent)",
              }}
            >
              {idx + 1}
            </span>
          ) : item.icon ? (
            <span
              className="mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md"
              style={{
                background: "var(--paper-card)",
                border: "1px solid var(--hairline)",
                color: "var(--ink-2)",
              }}
              aria-hidden="true"
            >
              {item.icon}
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug" style={{ color: "var(--ink-1)" }}>
              {item.title}
            </p>
            <p className="mt-0.5 text-sm leading-[1.5]" style={{ color: "var(--ink-2)" }}>
              {item.detail}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Keyboard shortcut cap matching Cascade's search bar ⌘K chip.
 */
export function GuideKeycap({ children }: { children: ReactNode }) {
  return (
    <kbd
      className="font-mono inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
      style={{
        background: "var(--paper-card)",
        border: "1.5px solid var(--hairline-strong)",
        color: "var(--ink-1)",
        boxShadow: "var(--shadow-xs)",
      }}
    >
      {children}
    </kbd>
  );
}
