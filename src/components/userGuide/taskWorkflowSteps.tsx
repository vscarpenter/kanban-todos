"use client";

import {
  ArrowRight,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Mail,
  Move,
  Plus,
  Share2,
  Sliders,
  Zap,
} from "lucide-react";
import { GuideCallout, GuideList, GuideSection } from "./GuidePrimitives";
import type { GuideStep } from "./guideStepTypes";

const MINI_COLUMNS = [
  { label: "TO DO", color: "var(--info)", hint: "New & queued work" },
  { label: "IN PROGRESS", color: "var(--warning)", hint: "Active · 5% slider" },
  { label: "DONE", color: "var(--olive)", hint: "Auto-set to 100%" },
] as const;

export function buildTaskWorkflowSteps(): GuideStep[] {
  return [
    {
      id: "tasks",
      shortLabel: "Tasks",
      title: "Creating, Moving & Sharing Tasks",
      summary:
        "Capture ideas quickly, organize tasks across three clear stages, and share formatted summaries without cloud logins.",
      icon: <Edit3 className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          {/* Live Inkwell 3-column mini workflow */}
          <GuideSection title="Three-column flow">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {MINI_COLUMNS.map((col) => (
                <div
                  key={col.label}
                  className="rounded-[12px] px-3 py-2.5"
                  style={{
                    background: "var(--paper-1)",
                    border: "1.5px solid var(--hairline-strong)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: col.color }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-mono text-[11px] font-semibold tracking-[0.1em]"
                      style={{ color: "var(--ink-1)" }}
                    >
                      {col.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm" style={{ color: "var(--ink-3)" }}>
                    {col.hint}
                  </p>
                </div>
              ))}
            </div>
          </GuideSection>

          <GuideSection title="Task creation & card actions">
            <GuideList
              items={[
                {
                  icon: <Plus className="h-3.5 w-3.5" />,
                  title: "Multiple ways to add a task",
                  detail:
                    "Click New Task in the board header, tap + in the To Do column, or press N / Cmd+K (Ctrl+K) anywhere.",
                },
                {
                  icon: <Sliders className="h-3.5 w-3.5" />,
                  title: "Expand Show Details for rich context",
                  detail:
                    "Add a description (up to 500 characters), Priority (Low, Medium, High), comma-separated tags, and custom dates.",
                },
                {
                  icon: <Move className="h-3.5 w-3.5" />,
                  title: "Drag across columns—even on touch screens",
                  detail:
                    "Drag cards directly between columns on desktop. On mobile, switch views using the To Do / In Progress / Done tabs or drag into the 3-column drop grid.",
                },
                {
                  icon: <ArrowRight className="h-3.5 w-3.5" />,
                  title: "Card ⋯ menu actions",
                  detail:
                    "Click ⋯ on any card to Edit Task, Move to Column, Move to Board (with confirmation), Archive, or Delete.",
                },
                {
                  icon: <Share2 className="h-3.5 w-3.5" />,
                  title: "Offline Share Task (Email or Clipboard)",
                  detail:
                    "Open ⋯ → Share Task to compose a pre-filled Email draft or copy task metadata as Plain Text or Markdown.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="tip" title="Share without exposing your board">
            <Mail className="inline h-3.5 w-3.5 mr-1 align-text-bottom" aria-hidden="true" />
            Share Task formats title, status, priority, dates, progress percentage, and tags locally
            on your machine so collaborators get everything they need offline.
          </GuideCallout>
        </div>
      ),
    },
    {
      id: "dates",
      shortLabel: "Dates & Progress",
      title: "Due Dates, Reminders & Progress",
      summary:
        "Schedule work in seconds with presets, full month navigation, overdue alerts, and 5%-step progress bars.",
      icon: <Calendar className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          {/* Interactive-style visual strip of presets & progress */}
          <div
            className="rounded-[12px] p-3.5 space-y-3"
            style={{
              background: "var(--paper-1)",
              border: "1.5px solid var(--hairline-strong)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {["Today", "Tomorrow", "Next Week", "No Date"].map((preset, i) => (
                  <span
                    key={preset}
                    className="rounded-md px-2.5 py-1 text-sm font-semibold"
                    style={
                      i === 0
                        ? {
                            background: "var(--accent-tint)",
                            color: "var(--accent)",
                            border: "1.5px solid var(--accent-strong-border)",
                          }
                        : {
                            background: "var(--paper-card)",
                            color: "var(--ink-2)",
                            border: "1.5px solid var(--hairline-strong)",
                          }
                    }
                  >
                    {preset}
                  </span>
                ))}
              </div>
              <span
                className="font-mono inline-flex items-center gap-1.5 text-[11px] tabular-nums"
                style={{ color: "var(--ink-3)" }}
              >
                <ChevronLeft className="h-3 w-3" />
                Calendar Month
                <ChevronRight className="h-3 w-3" />
              </span>
            </div>

            <div
              className="rounded-lg px-3 py-2.5"
              style={{
                background: "var(--paper-card)",
                border: "1.5px solid var(--hairline)",
              }}
            >
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="font-semibold" style={{ color: "var(--ink-1)" }}>
                  In Progress task bar
                </span>
                <span className="font-mono tabular-nums" style={{ color: "var(--ink-3)" }}>
                  65%
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ background: "var(--paper-2)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: "65%", background: "var(--warning)" }}
                />
              </div>
            </div>
          </div>

          <GuideSection title="Scheduling & tracking options">
            <GuideList
              items={[
                {
                  icon: <Zap className="h-3.5 w-3.5" />,
                  title: "One-tap quick presets",
                  detail:
                    "Pick Today, Tomorrow, Next Week, or No Date directly in the Create or Edit Task modal.",
                },
                {
                  icon: <Clock className="h-3.5 w-3.5" />,
                  title: "Multi-month calendar & 15-minute slots",
                  detail:
                    "Expand Custom Date & Time, browse forward or backward across months with < / >, pick any day, and choose an exact 15-minute time.",
                },
                {
                  icon: <Calendar className="h-3.5 w-3.5" />,
                  title: "Overdue highlighting & browser notifications",
                  detail:
                    "Cards past their deadline highlight clearly on the board. Turn on Enable notifications in Settings for periodic due-date reminders.",
                },
                {
                  icon: <BarChart3 className="h-3.5 w-3.5" />,
                  title: "Progress slider on active tasks",
                  detail:
                    "Open Edit Task on any In Progress card to update progress in 5% steps from 0% to 100%.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="info" title="Automatic completion">
            Moving a task into <span className="font-semibold">Done</span>—whether by dragging or
            via the <span className="font-semibold">⋯ → Move to Column</span> menu—automatically
            records a completion timestamp and sets progress to 100%.
          </GuideCallout>
        </div>
      ),
    },
  ];
}
