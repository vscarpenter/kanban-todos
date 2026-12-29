import type { ReactNode } from "react";

export interface GuideStepActions {
  onOpenShortcuts?: () => void;
  onOpenPrivacy?: () => void;
}

export interface GuideStep {
  id: string;
  shortLabel: string;
  title: string;
  summary: string;
  icon: ReactNode;
  content: ReactNode;
}
