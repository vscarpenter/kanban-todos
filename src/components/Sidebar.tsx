"use client";

import { useState } from "react";
import { SidebarHeader } from "./sidebar/SidebarHeader";
import { BoardsList } from "./sidebar/BoardsList";
import { NavigationMenu } from "./sidebar/NavigationMenu";
import { SidebarDialogs, type DialogType } from "./sidebar/SidebarDialogs";
import { VersionFooter } from "./VersionIndicator";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const [activeDialog, setActiveDialog] = useState<DialogType | null>(null);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[1px] pointer-events-none md:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          "fixed md:relative inset-y-0 left-0 z-40",
          "transform transition-transform duration-200 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "w-[280px] flex flex-col sidebar-glass",
        ].join(" ")}
        style={{
          background: "var(--paper-1)",
          borderRight: "1.5px solid var(--hairline-strong)",
        }}
      >
        <SidebarHeader onToggle={onToggle} />

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <BoardsList onCreateBoard={() => setActiveDialog("createBoard")} />
        </div>

        <div
          className="px-3 pt-3 pb-3 flex flex-col gap-2"
          style={{ borderTop: "1px solid var(--hairline)" }}
        >
          <NavigationMenu
            onExport={() => setActiveDialog("export")}
            onImport={() => setActiveDialog("import")}
            onSettings={() => setActiveDialog("settings")}
            onUserGuide={() => setActiveDialog("userGuide")}
            onArchive={() => setActiveDialog("archive")}
          />
          <VersionFooter />
        </div>
      </aside>

      <SidebarDialogs
        activeDialog={activeDialog}
        onDialogChange={setActiveDialog}
      />
    </>
  );
}
