"use client";

import {
  Archive,
  Bot,
  Download,
  Filter,
  Globe,
  Keyboard,
  Palette,
  RotateCcw,
  Search,
  Settings,
  Smartphone,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GuideCallout, GuideKeycap, GuideList, GuideSection } from "./GuidePrimitives";
import type { GuideStep, GuideStepActions } from "./guideStepTypes";

const SHORTCUT_REFERENCE = [
  { label: "New task on current board", keys: ["N"] },
  { label: "Quick add task modal", keys: ["⌘", "K"] },
  { label: "Switch between first 9 boards", keys: ["⌘", "1–9"] },
  { label: "Open Settings", keys: ["⌘", ","] },
  { label: "Open Keyboard Shortcuts dialog", keys: ["H"] },
  { label: "Open User Guide", keys: ["F1"] },
  { label: "Close modal or reset active search", keys: ["Esc"] },
] as const;

export function buildProductivitySteps(actions: GuideStepActions = {}): GuideStep[] {
  return [
    {
      id: "search",
      shortLabel: "Search & Filters",
      title: "Search & Cross-Board Filtering",
      summary:
        "Find any task instantaneously as you type—either inside the active board or grouped across every board at once.",
      icon: <Search className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          <GuideSection title="How search & filters work">
            <GuideList
              items={[
                {
                  icon: <Search className="h-3.5 w-3.5" />,
                  title: "Live instant filtering",
                  detail:
                    "Typing filters titles, descriptions, tags, and board names automatically (250ms debounce), flushes when leaving the input, or triggers immediately on Enter.",
                },
                {
                  icon: <Globe className="h-3.5 w-3.5" />,
                  title: "Search all boards (Cross-board mode)",
                  detail:
                    "Open Filters and enable Search all boards to see matching tasks grouped by board with one-click navigation back to any task's board.",
                },
                {
                  icon: <Filter className="h-3.5 w-3.5" />,
                  title: "Filter by Status & Priority",
                  detail:
                    "Narrow results to To Do, In Progress, or Done and Low, Medium, or High priority inside the Filters popover.",
                },
                {
                  icon: <RotateCcw className="h-3.5 w-3.5" />,
                  title: "Inline filter chips & quick reset",
                  detail:
                    "Active Status and Priority chips stay visible below the search bar for one-click removal, alongside X to clear text and Clear all / Esc to reset.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="tip" title="Remember your search scope">
            Cascade saves your <span className="font-semibold">Search all boards</span> setting
            automatically between sessions, so returning visits stay scoped the way you left them.
          </GuideCallout>
        </div>
      ),
    },
    {
      id: "archive-data",
      shortLabel: "Archive & Data",
      title: "Archive, Export & Import Backups",
      summary:
        "Keep boards calm without losing history: auto-archive done work, restore items anytime, and back up as portable JSON.",
      icon: <Archive className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          <GuideSection title="Cleaning up & portability">
            <GuideList
              items={[
                {
                  icon: <Archive className="h-3.5 w-3.5" />,
                  title: "Manual & automatic task archiving",
                  detail:
                    "Archive any task via ⋯ → Archive, or set Auto-archive completed tasks in Settings (1 day, 1 week, 1 month, 3 months, 1 year, or Never).",
                },
                {
                  icon: <Search className="h-3.5 w-3.5" />,
                  title: "Search & restore from Archive",
                  detail:
                    "Open Archive from the sidebar to search past work by title, description, tags, or board name—restore items with one click or delete permanently.",
                },
                {
                  icon: <Download className="h-3.5 w-3.5" />,
                  title: "Export Data to JSON",
                  detail:
                    "Choose specific subsets (boards, tasks, archived items, or settings), run pre-export validation, and download a portable JSON archive.",
                },
                {
                  icon: <Upload className="h-3.5 w-3.5" />,
                  title: "Import Data with conflict resolution",
                  detail:
                    "Upload a JSON backup to preview its contents and choose how to resolve any colliding boards or tasks before applying.",
                },
              ]}
            />
          </GuideSection>

          <GuideCallout tone="info" title="Regular backups across browsers">
            Because Cascade stores data locally inside each browser profile, downloading an
            Export JSON file lets you move boards between computers or keep an offline snapshot.
          </GuideCallout>
        </div>
      ),
    },
    {
      id: "shortcuts-app",
      shortLabel: "Shortcuts & App",
      title: "Shortcuts, Themes, PWA & Agent Tools",
      summary:
        "Tailor contrast, motion, and typography, install Cascade offline, drive workflows with hotkeys, or connect WebMCP agents.",
      icon: <Keyboard className="h-4 w-4" />,
      content: (
        <div className="space-y-5">
          <GuideSection title="Keyboard shortcuts">
            <div
              className="divide-y rounded-[12px]"
              style={{
                background: "var(--paper-1)",
                border: "1.5px solid var(--hairline-strong)",
              }}
            >
              {SHORTCUT_REFERENCE.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="text-sm" style={{ color: "var(--ink-2)" }}>
                    {item.label}
                  </span>
                  <span className="flex items-center gap-1 flex-shrink-0">
                    {item.keys.map((key) => (
                      <GuideKeycap key={key}>{key}</GuideKeycap>
                    ))}
                  </span>
                </div>
              ))}
            </div>

            {actions.onOpenShortcuts && (
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm" style={{ color: "var(--ink-3)" }}>
                  On Windows/Linux, use Ctrl in place of ⌘.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={actions.onOpenShortcuts}
                  className="h-8 gap-1.5 text-sm"
                >
                  <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                  Open Keyboard Shortcuts
                </Button>
              </div>
            )}
          </GuideSection>

          <GuideSection title="Customization, offline PWA & WebMCP">
            <GuideList
              items={[
                {
                  icon: <Palette className="h-3.5 w-3.5" />,
                  title: "Light, Dark, & System themes",
                  detail:
                    "Toggle themes instantly from the pill switcher in the sidebar footer or inside Settings.",
                },
                {
                  icon: <Settings className="h-3.5 w-3.5" />,
                  title: "Accessibility & reset controls",
                  detail:
                    "Settings offers High contrast mode, Reduce motion, Font size (Small / Medium / Large), shortcut enable/disable under Advanced, and Danger Zone app reset.",
                },
                {
                  icon: <Smartphone className="h-3.5 w-3.5" />,
                  title: "Installable Progressive Web App",
                  detail:
                    "Install Cascade on desktop or iOS/Android (visit /install/ or use your browser install prompt) for standalone offline use with automatic update prompts.",
                },
                {
                  icon: <Bot className="h-3.5 w-3.5" />,
                  title: "Browser agent tools (WebMCP)",
                  detail:
                    "In browsers supporting navigator.modelContext, Cascade registers local board and task tools automatically (shown as Agent tools on in the sidebar footer).",
                },
              ]}
            />
          </GuideSection>
        </div>
      ),
    },
  ];
}
