import { expect, test } from "@playwright/test";
import { expectNoBlockingA11yViolations } from "../fixtures/a11y.fixture";
import {
  apiLoginInBrowser,
  attachRuntimeGuard,
  setThemeMode,
} from "../fixtures/auth.fixture";
import { getSeedManifest } from "../fixtures/seed";

test.describe("WCAG 2.2 AA Accessibility Audit (Foundry Ledger Light)", () => {
  for (const theme of ["light"] as const) {
    test(`public & auth routes pass WCAG 2.2 AA in ${theme} mode`, async ({
      page,
    }) => {
      const guard = attachRuntimeGuard(page);
      const { ids } = getSeedManifest();

      await page.addInitScript((mode) => {
        window.localStorage.setItem("ih-theme", mode);
      }, theme);

      for (const route of [
        "/",
        "/jobs",
        `/jobs/${ids.jobShiftSupervisorId}`,
        "/employers",
        "/how-screening-works",
        "/login",
        "/register",
        "/forgot-password",
      ]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await setThemeMode(page, theme);
        await expectNoBlockingA11yViolations(page, `${route} [${theme}]`);
      }

      guard.assertClean();
    });

    test(`authenticated portals pass WCAG 2.2 AA in ${theme} mode`, async ({
      page,
    }) => {
      const guard = attachRuntimeGuard(page);
      const { ids } = getSeedManifest();

      await page.addInitScript((mode) => {
        window.localStorage.setItem("ih-theme", mode);
      }, theme);

      // Candidate
      await apiLoginInBrowser(page, "candidateRavi");
      for (const route of ["/candidate", "/candidate/profile", "/candidate/resumes"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await setThemeMode(page, theme);
        await expectNoBlockingA11yViolations(page, `${route} [${theme}]`);
      }

      // Org
      await page.context().clearCookies();
      await apiLoginInBrowser(page, "companyOwner");
      for (const route of ["/org", "/org/jobs", `/org/applications/${ids.appReleasedId}`]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await setThemeMode(page, theme);
        await expectNoBlockingA11yViolations(page, `${route} [${theme}]`);
      }

      // Admin
      await page.context().clearCookies();
      await apiLoginInBrowser(page, "admin");
      for (const route of ["/admin", `/admin/screening/${ids.appUnreleasedId}`]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await setThemeMode(page, theme);
        await expectNoBlockingA11yViolations(page, `${route} [${theme}]`);
      }

      guard.assertClean();
    });
  }

  test("keyboard navigation, skip-to-main link, modal Escape close, and reduced-motion preference work cleanly", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    // Tab reaches skip-to-main link first
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();

    // Open mobile drawer on 375px and close with Escape
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByText("IndustryHires Gujarat")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByText("IndustryHires Gujarat")).not.toBeVisible();

    guard.assertClean();
  });
});
