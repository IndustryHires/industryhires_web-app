import { expect, test } from "@playwright/test";
import { apiLoginInBrowser, attachRuntimeGuard } from "../fixtures/auth.fixture";
import { getSeedManifest } from "../fixtures/seed";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

test.describe("Responsive layout, overflow & scroll-visibility verification", () => {
  for (const vp of VIEWPORTS) {
    test(`public routes render cleanly without horizontal overflow at ${vp.name}`, async ({
      page,
    }) => {
      const guard = attachRuntimeGuard(page);
      const { ids } = getSeedManifest();
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of [
        "/",
        "/jobs",
        `/jobs/${ids.jobShiftSupervisorId}`,
        "/employers",
        "/how-screening-works",
        "/login",
        "/register",
      ]) {
        await page.goto(route, { waitUntil: "networkidle" });

        // Scroll through page to verify no stuck opacity:0 FadeUp sections
        await page.evaluate(async () => {
          window.scrollTo(0, document.body.scrollHeight / 2);
          window.scrollTo(0, document.body.scrollHeight);
          window.scrollTo(0, 0);
        });

        // Lazy images below the fold are not fetched by the instant scroll above; load them
        // all so the broken-image check only flags images that genuinely fail to load.
        await page.evaluate(async () => {
          const imgs = Array.from(document.querySelectorAll("img"));
          imgs.forEach((img) => (img.loading = "eager"));
          await Promise.all(imgs.map((img) => img.decode().catch(() => undefined)));
        });

        const metrics = await page.evaluate(() => {
          const overflow =
            document.documentElement.scrollWidth > window.innerWidth + 1;
          const brokenImgs = Array.from(document.querySelectorAll("img"))
            .filter((img) => {
              const style = window.getComputedStyle(img);
              return (
                style.display !== "none" &&
                style.visibility !== "hidden" &&
                (!img.complete || img.naturalWidth === 0)
              );
            })
            .map((img) => img.getAttribute("src"));

          const hiddenSections = Array.from(
            document.querySelectorAll("main section"),
          ).filter((sec) => {
            const op = parseFloat(window.getComputedStyle(sec).opacity);
            return op < 0.9;
          }).length;

          return {
            overflow,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            brokenImgs,
            hiddenSections,
          };
        });

        expect(
          metrics.overflow,
          `${route} at ${vp.name} overflowed: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
        ).toBe(false);
        expect(metrics.brokenImgs, `Broken images on ${route}`).toEqual([]);
        expect(
          metrics.hiddenSections,
          `Invisible sections on ${route}`,
        ).toBe(0);
      }

      // On mobile, verify /jobs filter sheet opens & closes cleanly
      if (vp.width <= 768) {
        await page.goto("/jobs", { waitUntil: "networkidle" });
        await page.getByRole("button", { name: /Filters/i }).click();
        await expect(page.getByText("Filter openings")).toBeVisible();
        await page.getByRole("button", { name: /Show \d+ role/i }).click();
        await expect(page.getByText("Filter openings")).not.toBeVisible();
      }

      guard.assertClean();
    });
  }

  test("authenticated portals render without horizontal overflow on mobile 375px and desktop 1440px", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);

    const checks: Array<{
      role: "candidateRavi" | "companyOwner" | "admin";
      routes: string[];
    }> = [
      { role: "candidateRavi", routes: ["/candidate", "/candidate/profile", "/candidate/resumes", "/candidate/applications"] },
      { role: "companyOwner", routes: ["/org", "/org/jobs", "/org/applications", "/org/profile", "/org/members"] },
      { role: "admin", routes: ["/admin", "/admin/organizations", "/admin/jobs", "/admin/screening", "/admin/candidates", "/admin/audit-logs"] },
    ];

    for (const group of checks) {
      await page.context().clearCookies();
      await apiLoginInBrowser(page, group.role);
      for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        for (const route of group.routes) {
          await page.goto(route, { waitUntil: "networkidle" });
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1,
          );
          expect(overflow, `Overflow on ${route} at ${vp.name}`).toBe(false);
        }
      }
    }

    guard.assertClean();
  });
});
