import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const WCAG_22_AA_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

/**
 * Runs Axe WCAG 2.2 AA scan and fails on any critical or serious violation.
 * Returns full violations list for optional reporting.
 */
export async function expectNoBlockingA11yViolations(
  page: Page,
  label: string,
) {
  const results = await new AxeBuilder({ page })
    .withTags(WCAG_22_AA_TAGS)
    .analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );

  if (blocking.length > 0) {
    const formatted = blocking
      .map(
        (v) =>
          `[${v.impact?.toUpperCase()}] ${v.id}: ${v.help}\n` +
          v.nodes
            .slice(0, 3)
            .map((n) => `  - ${n.target.join(" ")} :: ${n.failureSummary}`)
            .join("\n"),
      )
      .join("\n\n");
    expect(
      blocking,
      `Blocking WCAG 2.2 AA violations on ${label}:\n${formatted}`,
    ).toEqual([]);
  }

  return results.violations;
}
