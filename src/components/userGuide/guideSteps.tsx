"use client";

import { buildIntroBoardSteps } from "./introBoardSteps";
import { buildProductivitySteps } from "./productivitySteps";
import { buildTaskWorkflowSteps } from "./taskWorkflowSteps";
import type { GuideStep, GuideStepActions } from "./guideStepTypes";

export function buildGuideSteps(actions: GuideStepActions = {}): GuideStep[] {
  return [
    ...buildIntroBoardSteps(actions),
    ...buildTaskWorkflowSteps(),
    ...buildProductivitySteps(actions),
  ];
}

export const guideSteps: GuideStep[] = buildGuideSteps();
