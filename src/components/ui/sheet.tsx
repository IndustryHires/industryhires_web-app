"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export function SheetContent({
  children,
  side = "right",
  className,
}: {
  children: ReactNode;
  side?: "left" | "right";
  className?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#23272A]/45 backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed top-0 z-50 flex h-full w-full max-w-md flex-col border-border bg-surface text-text shadow-elevated focus:outline-none",
          side === "right" ? "right-0 border-l" : "left-0 max-w-xs border-r",
          className,
        )}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({
  title,
  description,
  inverted = false,
}: {
  title: string;
  description?: string;
  inverted?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 border-b px-5 py-4",
        inverted ? "border-[#F2EFE9]/15" : "border-border",
      )}
    >
      <div className="min-w-0">
        <DialogPrimitive.Title
          className={cn(
            "font-sans text-base font-semibold tracking-tight",
            inverted ? "text-[#F2EFE9]" : "text-text",
          )}
        >
          {title}
        </DialogPrimitive.Title>
        {description && (
          <DialogPrimitive.Description
            className={cn(
              "mt-0.5 text-xs",
              inverted ? "text-[#B4BAB6]" : "text-muted-fg",
            )}
          >
            {description}
          </DialogPrimitive.Description>
        )}
      </div>
      <DialogPrimitive.Close
        aria-label="Close panel"
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer",
          inverted
            ? "text-[#B4BAB6] hover:bg-[#F2EFE9]/10 hover:text-[#F2EFE9]"
            : "text-muted-fg hover:bg-subtle hover:text-text",
        )}
      >
        <X size={16} weight="bold" aria-hidden="true" />
      </DialogPrimitive.Close>
    </div>
  );
}
