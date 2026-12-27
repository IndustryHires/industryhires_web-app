"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import type { ReactNode } from "react";
import { useRef } from "react";

export function Parallax({
  children,
  className,
  offset = 40,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, offset]);

  const classes = className ? `relative ${className}` : "relative";

  if (reduce) {
    return (
      <div ref={ref} className={classes}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={classes} style={{ y }}>
      {children}
    </motion.div>
  );
}
