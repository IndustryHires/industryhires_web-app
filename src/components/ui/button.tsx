"use client";

import { Slot } from "@radix-ui/react-slot";
import { motion, useReducedMotion } from "motion/react";
import {
  type MouseEventHandler,
  type ReactNode,
  type KeyboardEventHandler,
  type PointerEventHandler,
  useState,
} from "react";
import { spring } from "@/lib/motion";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = {
  variant?: Variant;
  asChild?: boolean;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onPointerDown?: PointerEventHandler<HTMLButtonElement>;
  onPointerUp?: PointerEventHandler<HTMLButtonElement>;
  onPointerLeave?: PointerEventHandler<HTMLButtonElement>;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
  onKeyUp?: KeyboardEventHandler<HTMLButtonElement>;
};

const variantClass: Record<Variant, string> = {
  primary:
    "bg-signal text-ink border-ink shadow-hard hover:bg-signal-hover focus-visible:outline-signal",
  secondary:
    "bg-paper-elevated text-ink border-ink shadow-hard-sm hover:bg-mist focus-visible:outline-signal",
  ghost:
    "bg-transparent text-ink border-transparent shadow-none hover:bg-mist/60 focus-visible:outline-signal",
};

const baseClass =
  "inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-[4px] border-2 px-5 py-3 font-sans text-base font-semibold tracking-tight transition-colors disabled:pointer-events-none disabled:opacity-45";

export function Button({
  variant = "primary",
  asChild = false,
  children,
  className = "",
  disabled,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onKeyDown,
  onKeyUp,
  onClick,
  type = "button",
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const classes = `${baseClass} ${variantClass[variant]} ${className}`;

  if (asChild) {
    return <Slot className={classes}>{children}</Slot>;
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      className={classes}
      animate={
        reduceMotion
          ? { scale: 1 }
          : pressed
            ? { scaleX: 1.02, scaleY: 0.97 }
            : { scaleX: 1, scaleY: 1 }
      }
      transition={spring.snappy}
      onClick={onClick}
      onPointerDown={(e) => {
        setPressed(true);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        setPressed(false);
        onPointerUp?.(e);
      }}
      onPointerLeave={(e) => {
        setPressed(false);
        onPointerLeave?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") setPressed(true);
        onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        setPressed(false);
        onKeyUp?.(e);
      }}
    >
      {children}
    </motion.button>
  );
}
