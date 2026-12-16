"use client";

import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "copper" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary:
    "bg-cta text-cta-fg border border-transparent hover:bg-cta-hover shadow-xs",
  copper:
    "bg-accent text-accent-fg border border-transparent hover:bg-accent-hover shadow-xs",
  secondary:
    "bg-elevated text-text border border-border-strong/75 hover:border-border-strong hover:bg-subtle/60",
  ghost:
    "bg-transparent text-text-secondary border border-transparent hover:bg-subtle/70 hover:text-text",
  danger:
    "bg-danger-soft text-danger border border-danger/30 hover:bg-danger hover:text-white",
};

const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3 text-xs",
  md: "min-h-10 px-4 text-sm",
  lg: "min-h-11 px-5 text-sm font-semibold",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const classes = cn(base, variants[variant], sizes[size], className);

  if (asChild) {
    return (
      <Comp className={classes} {...rest}>
        {children}
      </Comp>
    );
  }

  return (
    <Comp className={classes} disabled={disabled || loading} {...rest}>
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </Comp>
  );
}
