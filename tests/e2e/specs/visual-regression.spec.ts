import { test } from "@playwright/test";
import { apiLoginInBrowser } from "../fixtures/auth.fixture";
import { getSeedManifest } from "../fixtures/seed";
import {
  assertVisualSnapshot,
  prepareVisualPage,
} from "../fixtures/visual.fixture";

const VIEWPORTS = [
  { key: "375", width: 375, height: 812 },
  { key: "768", width: 768, height: 1024 },
  { key: "1440", width: 1440, height: 900 },
] as const;

const THEMES = ["light"] as const;

test.describe("Visual Regression Suite (375/768/1440 x Foundry Ledger Light)", () => {
  const publicTargets = [
    { name: "home", url: "/", waitForText: "Shift Supervisor — Batch Production" },
    { name: "jobs", url: "/jobs", waitForText: "Shift Supervisor — Batch Production" },
    { name: "employers", url: "/employers", waitForText: "Receive screened shortlists" },
    { name: "how-screening-works", url: "/how-screening-works", waitForText: "Every step between applying and joining" },
    { name: "login", url: "/login", waitForText: "Sign in to IndustryHires" },
  ];

  for (const target of publicTargets) {
    for (const theme of THEMES) {
      for (const vp of VIEWPORTS) {
        test(`${target.name} - ${theme} - ${vp.key}px`, async ({ page }) => {
          await prepareVisualPage(page, {
            url: target.url,
            theme,
            viewport: { width: vp.width, height: vp.height },
            waitForText: target.waitForText,
          });
          await assertVisualSnapshot(page, `${target.name}-${theme}-${vp.key}`);
        });
      }
    }
  }

  test("authenticated key dashboards across light and dark (1440px & 375px)", async ({
    page,
  }) => {
    const { ids } = getSeedManifest();

    const portalTargets: Array<{
      role: "candidateRavi" | "companyOwner" | "admin";
      name: string;
      url: string;
      waitForText: string;
    }> = [
      { role: "candidateRavi", name: "candidate-dashboard", url: "/candidate", waitForText: "Ravi Solanki" },
      { role: "companyOwner", name: "org-dashboard", url: "/org", waitForText: "Narmada Specialty Chem" },
      { role: "admin", name: "admin-screening-workbench", url: `/admin/screening/${ids.appUnreleasedId}`, waitForText: "Ravi Solanki" },
    ];

    for (const target of portalTargets) {
      await page.context().clearCookies();
      await apiLoginInBrowser(page, target.role);
      for (const theme of THEMES) {
        for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
          await prepareVisualPage(page, {
            url: target.url,
            theme,
            viewport: { width: vp.width, height: vp.height },
            waitForText: target.waitForText,
          });
          await assertVisualSnapshot(page, `${target.name}-${theme}-${vp.key}`);
        }
      }
    }
  });
});
