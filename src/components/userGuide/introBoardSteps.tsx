"use client";

import {
  ArrowRightLeft,
  ArrowUpDown,
  Briefcase,
  CheckCircle,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderKanban,
  Keyboard,
  Layers,
  MoreHorizontal,
  Palette,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DOT_COLORS } from "@/lib/utils/boardIcons";
import { GuideCallout, GuideList, GuideSection } from "./GuidePrimitives";
import type { GuideStep, GuideStepActions } from "./guideStepTypes";

export function buildIntroBoardSteps(actions: GuideStepActions = {}): GuideStep[] {
  return [
    {
      id: "welcome",
      shortLabel: "Welcome",
      title: "Welcome to Cascade",
      summary:
        "A fast, local-first Kanban workspace designed to run completely in your browser without accounts, tracking, or servers.",
      icon: <Sparkles className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          <GuideSection title="What is built in">
            <GuideList
              items={[
                {
                  icon: <FolderKanban className="h-3.5 w-3.5" />,
                  title: "Multi-board organization",
                  detail:
                    "Keep work, personal goals, or sprints in separate boards with 12 custom icons, 7 accent dot colors, and sidebar reordering.",
                },
                {
                  icon: <ArrowRightLeft className="h-3.5 w-3.5" />,
                  title: "Three-stage Kanban workflow",
                  detail:
                    "Move tasks across To Do, In Progress, and Done via drag-and-drop, mobile column tabs, or card menus.",
                },
                {
                  icon: <Search className="h-3.5 w-3.5" />,
                  title: "Instant search & cross-board filters",
                  detail:
                    "Filter live by text, tags, priority, and status—either on the current board or grouped across every board.",
                },
                {
                  icon: <Download className="h-3.5 w-3.5" />,
                  title: "Archive, JSON backups, & offline app support",
                  detail:
                    "Auto-archive completed work, export or merge JSON backups, install Cascade as a PWA, and work seamlessly offline.",
                },
                {
                  icon: <Keyboard className="h-3.5 w-3.5" />,
                  title: "Keyboard-first navigation & agent tools",
                  detail:
                    "Create tasks, jump between boards, open settings with shortcuts, or connect compatible WebMCP browser agents.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="privacy" title="Your data stays on this device">
            <div className="space-y-2.5">
              <p>
                Boards, tasks, archive items, and preferences live in your browser&apos;s local
                IndexedDB storage. Nothing is uploaded or synced unless you export a backup or
                choose to email/copy a shared task.
              </p>
              {actions.onOpenPrivacy && (
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={actions.onOpenPrivacy}
                    className="h-8 gap-1.5 text-sm"
                  >
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                    Read Privacy Policy
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </GuideCallout>
        </div>
      ),
    },
    {
      id: "boards",
      shortLabel: "Boards",
      title: "Boards & Sidebar Appearance",
      summary:
        "Create dedicated boards for each project, customize their visual identity, reorder your sidebar, or duplicate templates.",
      icon: <Layers className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          {/* Faithful anatomy preview of a Cascade sidebar board item */}
          <GuideSection title="Anatomy of a sidebar board">
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] p-3.5"
              style={{
                background: "var(--paper-1)",
                border: "1.5px solid var(--hairline-strong)",
              }}
            >
              <div
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 flex-1 min-w-[220px]"
                style={{
                  background: "var(--paper-card)",
                  border: "1.5px solid var(--hairline-strong)",
                  boxShadow: "var(--shadow-xs)",
                }}
              >
                <span
                  className="relative flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md"
                  style={{
                    background: "var(--paper-2)",
                    border: "1.5px solid var(--hairline)",
                    color: "var(--ink-2)",
                  }}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: DOT_COLORS[0].hex,
                      boxShadow: "0 0 0 1.5px var(--paper-card)",
                    }}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate" style={{ color: "var(--ink-1)" }}>
                    Work Tasks
                  </div>
                  <div className="text-[11px] truncate" style={{ color: "var(--ink-3)" }}>
                    Icon tile + locked dot accent
                  </div>
                </div>
                <span
                  className="font-mono inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] tabular-nums"
                  style={{
                    background: "var(--paper-1)",
                    border: "1px solid var(--hairline)",
                    color: "var(--ink-3)",
                  }}
                >
                  4
                </span>
                <MoreHorizontal className="h-3.5 w-3.5" style={{ color: "var(--ink-3)" }} />
              </div>

              <div className="flex items-center gap-1.5 px-1" aria-label="Available board accent dot colors">
                {DOT_COLORS.map((dot) => (
                  <span
                    key={dot.key}
                    title={dot.label}
                    className="h-3.5 w-3.5 rounded-full"
                    style={{
                      backgroundColor: dot.hex,
                      boxShadow: "0 0 0 1.5px var(--paper-card)",
                    }}
                  />
                ))}
              </div>
            </div>
          </GuideSection>

          <GuideSection title="Managing boards">
            <GuideList
              numbered
              items={[
                {
                  icon: <Plus className="h-3.5 w-3.5" />,
                  title: "Add a board anytime",
                  detail:
                    "Click the + (Add board) button beside BOARDS in the sidebar. Give it a clear title and optional description.",
                },
                {
                  icon: <Palette className="h-3.5 w-3.5" />,
                  title: "Pick an icon and accent dot",
                  detail:
                    "Choose from 12 board icons and 7 persistent dot colors so projects stand out in both light and dark themes.",
                },
                {
                  icon: <ArrowUpDown className="h-3.5 w-3.5" />,
                  title: "Reorder your board list",
                  detail:
                    "Hover a board row (or tap on touch screens) to reveal up/down arrows that move boards in any order.",
                },
                {
                  icon: <Copy className="h-3.5 w-3.5" />,
                  title: "Edit, duplicate, or collapse",
                  detail:
                    "Open the board ⋯ menu to rename, restyle, or duplicate a board. Collapse the sidebar via < on desktop or × on mobile to focus.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="warn" title="Safe board deletion">
            Deleting a board via its <span className="font-semibold">⋯</span> menu permanently
            removes all tasks inside it and asks you to type the board&apos;s exact name to confirm.
            Your default board (<CheckCircle className="inline h-3.5 w-3.5 mx-0.5 align-text-bottom" /> Work Tasks) cannot be deleted.
          </GuideCallout>
          <span className="sr-only">
            <Trash2 />
          </span>
        </div>
      ),
    },
  ];
}
