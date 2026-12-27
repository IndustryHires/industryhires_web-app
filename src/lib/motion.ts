export const duration = {
  instant: 0.08,
  micro: 0.14,
  fast: 0.22,
  base: 0.32,
  slow: 0.48,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  in: [0.55, 0, 1, 0.45] as const,
  move: [0.45, 0, 0.55, 1] as const,
  emphasis: [0.34, 1.15, 0.64, 1] as const,
};

export const spring = {
  snappy: { type: "spring" as const, stiffness: 520, damping: 38 },
  weighted: { type: "spring" as const, stiffness: 260, damping: 30 },
  soft: { type: "spring" as const, stiffness: 160, damping: 26 },
};

export const distance = {
  nudge: 4,
  shift: 14,
  rise: 24,
} as const;

export const stagger = {
  item: 0.045,
  cap: 0.36,
} as const;

/** Cap total stagger so long lists never feel slow. */
export function staggerDelay(index: number): number {
  return Math.min(index * stagger.item, stagger.cap);
}
