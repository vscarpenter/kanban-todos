"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const DialogOpenContext = React.createContext<boolean | undefined>(undefined)

function Dialog({
  open,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return (
    <DialogOpenContext.Provider value={open}>
      <DialogPrimitive.Root data-slot="dialog" open={open} {...props} />
    </DialogOpenContext.Provider>
  )
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:fill-mode-forwards data-[state=closed]:!pointer-events-none fixed inset-0 z-50 backdrop-blur-[4px]",
        className
      )}
      style={{ background: "rgba(28, 26, 23, 0.32)" }}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  onPointerDownOutside,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  const isOpen = React.useContext(DialogOpenContext)
  // Guard against a Radix DismissableLayer race when a closing dialog stays
  // mounted during its 180ms exit animation: a pointerdown outside the closing
  // dialog (e.g. clicking Cancel on a parent dialog) can reopen it on click,
  // and DismissableLayer's deferred click handler then immediately fires
  // onDismiss() on the newly reopened dialog.
  const blockClosedPointerDownRef = React.useRef(false)

  React.useEffect(() => {
    if (isOpen !== false) return
    let resetTimer: number | undefined
    const handlePointerDownCapture = () => {
      blockClosedPointerDownRef.current = true
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => {
        blockClosedPointerDownRef.current = false
      }, 0)
    }
    document.addEventListener("pointerdown", handlePointerDownCapture, true)
    return () => {
      window.clearTimeout(resetTimer)
      document.removeEventListener("pointerdown", handlePointerDownCapture, true)
    }
  }, [isOpen])

  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        onPointerDownOutside={(event) => {
          if (blockClosedPointerDownRef.current || isOpen === false) {
            event.preventDefault()
          }
          onPointerDownOutside?.(event)
        }}
        className={cn(
          // Custom enter/exit motion (see globals.css .cascade-dialog-content):
          // single keyframe handles both opacity + translateY so we don't race
          // Tailwind's animate-in / fade-out-0 utilities.
          "cascade-dialog-content data-[state=closed]:!pointer-events-none fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 p-6 sm:max-w-lg",
          className
        )}
        style={{
          background: "var(--paper-card)",
          border: "1px solid var(--hairline-strong)",
          borderRadius: "16px",
          boxShadow: "var(--shadow-xl)",
        }}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-2 right-2 inline-flex h-[45px] w-[45px] items-center justify-center rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none sm:top-4 sm:right-4 sm:h-8 sm:w-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-serif text-[22px] font-normal leading-tight",
        className
      )}
      style={{ letterSpacing: "-0.015em", color: "var(--ink-1)" }}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
}
