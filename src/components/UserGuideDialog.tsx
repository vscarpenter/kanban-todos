"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { buildGuideSteps } from "./userGuide/guideSteps";

interface UserGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserGuideDialog({ open, onOpenChange }: UserGuideDialogProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const steps = useMemo(
    () =>
      buildGuideSteps({
        onOpenShortcuts: () => {
          onOpenChange(false);
          document.dispatchEvent(new CustomEvent("show-keyboard-shortcuts"));
        },
        onOpenPrivacy: () => {
          window.open("/privacy/", "_blank", "noopener,noreferrer");
        },
      }),
    [onOpenChange]
  );

  const activeStep = steps[currentStep] ?? steps[0];
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;

  const goToStep = (index: number) => {
    const clamped = Math.max(0, Math.min(index, steps.length - 1));
    setCurrentStep(clamped);
  };

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [currentStep, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[780px] max-h-[85vh] p-0 flex flex-col gap-0 overflow-hidden">
        {/* Masthead */}
        <DialogHeader className="px-5 py-4 sm:px-6 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2.5 pr-8">
            <span
              className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
              style={{
                background: "var(--accent-tint)",
                border: "1.5px solid var(--accent-strong-border)",
                color: "var(--accent)",
              }}
              aria-hidden="true"
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-left">Cascade User Guide</DialogTitle>
              <p className="text-sm text-left" style={{ color: "var(--ink-3)" }}>
                Everything Cascade can do, organized for daily reference
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Mobile chapter pill bar */}
        <nav
          aria-label="User guide chapters"
          className="flex md:hidden items-center gap-1.5 px-4 py-2.5 border-b border-border overflow-x-auto scrollbar-hide flex-shrink-0"
          style={{ background: "var(--paper-1)" }}
        >
          {steps.map((step, index) => {
            const active = index === currentStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => goToStep(index)}
                aria-current={active ? "step" : undefined}
                className="inline-flex min-h-[36px] flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
                style={
                  active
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
                <span aria-hidden="true">{step.icon}</span>
                <span>{step.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Body: Desktop TOC rail + Reading column */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <nav
            aria-label="Guide table of contents"
            className="hidden md:flex md:w-[224px] flex-col gap-1 p-3.5 border-r border-border overflow-y-auto flex-shrink-0"
            style={{ background: "var(--paper-1)" }}
          >
            {steps.map((step, index) => {
              const active = index === currentStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-current={active ? "step" : undefined}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--paper-2)]"
                  style={
                    active
                      ? {
                          background: "var(--paper-card)",
                          color: "var(--ink-1)",
                          fontWeight: 600,
                          border: "1.5px solid var(--hairline-strong)",
                          boxShadow: "var(--shadow-xs)",
                        }
                      : {
                          color: "var(--ink-2)",
                          fontWeight: 500,
                          border: "1.5px solid transparent",
                        }
                  }
                >
                  <span
                    className="flex-shrink-0"
                    style={{ color: active ? "var(--accent)" : "var(--ink-3)" }}
                    aria-hidden="true"
                  >
                    {step.icon}
                  </span>
                  <span className="truncate">{step.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Calm reading pane */}
          <div ref={contentRef} className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <article className="max-w-[60ch] space-y-5">
              <header className="space-y-2 pb-1">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: "var(--paper-1)",
                      border: "1.5px solid var(--hairline-strong)",
                      color: "var(--accent)",
                    }}
                    aria-hidden="true"
                  >
                    {activeStep.icon}
                  </span>
                  <h3
                    className="font-serif text-2xl leading-tight font-normal tracking-[-0.015em]"
                    style={{ color: "var(--ink-1)" }}
                  >
                    {activeStep.title}
                  </h3>
                </div>
                <p className="text-base leading-[1.55]" style={{ color: "var(--ink-2)" }}>
                  {activeStep.summary}
                </p>
              </header>

              {activeStep.content}
            </article>
          </div>
        </div>

        {/* Sticky footer */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6 border-t border-border flex-shrink-0"
          style={{ background: "var(--paper-1)" }}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => goToStep(currentStep - 1)}
            disabled={isFirst}
            className="gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </Button>

          <span
            className="font-mono text-[11px] font-medium tabular-nums"
            style={{ color: "var(--ink-3)" }}
            aria-live="polite"
          >
            {currentStep + 1} of {steps.length}
          </span>

          {isLast ? (
            <Button type="button" size="sm" onClick={() => onOpenChange(false)}>
              Get Started
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => goToStep(currentStep + 1)}
              className="gap-1.5"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
