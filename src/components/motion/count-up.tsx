"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type CountUpProps = {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  durationMs?: number;
};

export function CountUp({
  value,
  suffix = "",
  prefix = "",
  className,
  durationMs = 650,
}: CountUpProps) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduce || value <= 0) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduce]);

  const shown = reduce || value <= 0 ? value : display;

  return (
    <span className={className}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}
