"use client";

import {
  Settings,
  Archive,
  HelpCircle,
  Keyboard,
  Download,
  Upload,
  Shield,
  FileText,
  Info,
} from "@/lib/icons";

interface NavigationMenuProps {
  onExport: () => void;
  onImport: () => void;
  onSettings: () => void;
  onUserGuide: () => void;
  onArchive: () => void;
}

interface NavItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  shortcut?: string;
  subtle?: boolean;
}

function NavItem({ icon: Icon, label, onClick, shortcut, subtle = false }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        subtle
          ? "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink-1)] md:min-h-0"
          : "flex min-h-[45px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-[var(--paper-2)] md:min-h-0"
      }
      style={{
        fontSize: subtle ? "11.5px" : "12.5px",
        fontWeight: subtle ? 400 : 500,
        color: subtle ? "var(--ink-3)" : "var(--ink-2)",
      }}
    >
      <span className="flex items-center gap-2.5">
        <Icon className={subtle ? "h-3.5 w-3.5" : "h-4 w-4"} />
        <span>{label}</span>
      </span>
      {shortcut && (
        <kbd
          className="font-mono hidden md:inline-flex items-center px-1.5 py-px rounded"
          style={{
            fontSize: "10.5px",
            color: "var(--ink-4)",
            background: "var(--paper-card)",
            border: "1px solid var(--hairline)",
          }}
        >
          {shortcut}
        </kbd>
      )}
    </button>
  );
}

export function NavigationMenu({
  onExport,
  onImport,
  onSettings,
  onUserGuide,
  onArchive,
}: NavigationMenuProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <NavItem icon={Download} label="Export Data" onClick={onExport} />
      <NavItem icon={Upload} label="Import Data" onClick={onImport} />
      <NavItem icon={Archive} label="Archive" onClick={onArchive} />
      <NavItem icon={Settings} label="Settings" onClick={onSettings} />
      <NavItem
        icon={Keyboard}
        label="Keyboard Shortcuts"
        shortcut="?"
        onClick={() => document.dispatchEvent(new CustomEvent("show-keyboard-shortcuts"))}
      />
      <NavItem icon={HelpCircle} label="User Guide" onClick={onUserGuide} />
      <div
        className="my-1.5"
        style={{ borderTop: "1px solid var(--hairline)" }}
        aria-hidden="true"
      />
      <NavItem subtle icon={Info} label="About Cascade" onClick={() => window.open("/about/", "_blank")} />
      <NavItem subtle icon={Shield} label="Privacy Policy" onClick={() => window.open("/privacy/", "_blank")} />
      <NavItem subtle icon={FileText} label="Terms of Service" onClick={() => window.open("/terms/", "_blank")} />
    </div>
  );
}
