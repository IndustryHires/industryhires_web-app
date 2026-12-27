"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { duration, ease, staggerDelay } from "@/lib/motion";

type FadeUpProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  index?: number;
  once?: boolean;
};

/**
 * Deterministic Foundry Ledger entrance: subtle 6px rise with guaranteed visible
 * opacity (never leaves sections stuck at opacity: 0 on jump/scroll).
 */
export function FadeUp({
  children,
  className,
  delay,
  index = 0,
}: FadeUpProps) {
  const reduce = useReducedMotion();
  const d = Math.min(delay ?? staggerDelay(index), 0.16);

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.96, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.fast, ease: ease.out, delay: d }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerChildren({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: 0.03,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export const staggerItemVariants = {
  hidden: { opacity: 0.96, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.fast, ease: ease.out },
  },
};
