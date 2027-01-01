import { expect, test } from "@playwright/test";
import { attachRuntimeGuard } from "../fixtures/auth.fixture";
import { getSeedManifest } from "../fixtures/seed";

test.describe("Public navigation, discovery & theme persistence", () => {
  test("homepage renders hero, promise tile, live openings, QA states, and zero anonymous 403s", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const forbiddenUrls: string[] = [];
    page.on("response", (res) => {
      if (res.status() === 403) forbiddenUrls.push(res.url());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("main").getByText("Shift Supervisor — Batch Production"),
    ).toBeVisible();

    // Foundry Ledger is strictly light-only
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);

    // QA state hooks on featured jobs
    await page.goto("/?featured=empty");
    await expect(
      page.getByRole("heading", { name: "No published openings right now" }),
    ).toBeVisible();

    await page.goto("/?featured=error");
    await expect(
      page.getByRole("heading", { name: "Could not load featured openings" }),
    ).toBeVisible();

    // Secondary public routes
    for (const [route, heading] of [
      ["/employers", "Hire Smarter. Save Time."],
      ["/how-screening-works", "How Screening Works"],
      ["/privacy", "Privacy & Consent Policy"],
      ["/terms", "Terms & Conditions"],
    ] as const) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    }

    expect(forbiddenUrls, "Guest visits must never trigger 403 responses").toEqual([]);
    guard.assertClean();
  });

  test("job search supports keyword, location filter, URL sync, reload persistence, and empty state", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await page.goto("/jobs");

    await expect(page.getByText("Shift Supervisor — Batch Production")).toBeVisible();
    await expect(page.getByText("EHS Officer — Dahej Plant")).toBeVisible();

    // Filter by location (Dahej)
    await page.getByRole("button", { name: /^Location:/ }).click();
    await page.getByRole("button", { name: /^Dahej/ }).click();
    await expect(page).toHaveURL(/locationId=/);
    await expect(page.getByText("EHS Officer — Dahej Plant")).toBeVisible();
    await expect(page.getByText("Shift Supervisor — Batch Production")).not.toBeVisible();

    // Persists across reload
    await page.reload();
    await expect(page.getByText("EHS Officer — Dahej Plant")).toBeVisible();

    // Clear and test keyword search + empty result state
    await page.getByRole("button", { name: /^Location:/ }).click();
    await page.getByRole("button", { name: /^All Locations/ }).click();
    await page
      .getByLabel("Search roles by title, designation, or description")
      .fill("nonexistent-turbine-xyz");
    await expect(page.getByText("No matching roles found")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByText("Shift Supervisor — Batch Production")).toBeVisible();

    guard.assertClean();
  });

  test("job detail displays full metadata, redacts confidential agency client, and 404s invalid IDs", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const { ids } = getSeedManifest();

    await page.goto(`/jobs/${ids.jobShiftSupervisorId}`);
    await expect(
      page.getByRole("heading", {
        name: "Shift Supervisor — Batch Production",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("main").getByText("5–8 yrs")).toBeVisible();
    await expect(page.getByRole("main").getByText("Process Safety")).toBeVisible();
    await expect(page.getByRole("main").getByText("Narmada Specialty Chem").first()).toBeVisible();

    // Confidential agency job must NOT leak non-public clientCompanyName
    await page.goto(`/jobs/${ids.jobAgencyConfidentialId}`);
    await expect(
      page.getByRole("heading", {
        name: "DCS Instrumentation Specialist",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByText("Confidential Petrochem Client")).not.toBeVisible();

    // Draft / unpublished job renders not-found boundary
    await page.goto(`/jobs/${ids.jobDraftId}`);
    await expect(page.getByText("Page not found")).toBeVisible();

    guard.assertClean();
  });
});
