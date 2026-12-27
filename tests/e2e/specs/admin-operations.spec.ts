import { expect, test } from "@playwright/test";
import { attachRuntimeGuard, loginAsSeedRole } from "../fixtures/auth.fixture";
import { mockR2Storage } from "../fixtures/r2-mock";

test.describe("Admin operations queues, moderation & directory", () => {
  test("admin inspects dashboard, verifies pending org, moderates pending job, searches candidates & views audit logs", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await mockR2Storage(page);
    await loginAsSeedRole(page, "admin");

    // Dashboard overview
    await expect(
      page.getByRole("heading", { name: "Operations Overview" }),
    ).toBeVisible();

    // Organization verification queue
    await page.goto("/admin/organizations");
    await expect(
      page.getByRole("table").getByText("Jhagadia Polymers Ltd").first(),
    ).toBeVisible();
    await page
      .locator("tr", { hasText: "Jhagadia Polymers Ltd" })
      .getByRole("button", { name: "Inspect" })
      .click();
    await expect(
      page.getByText("GST Certificate & Factory License attached"),
    ).toBeVisible();
    await page
      .getByLabel(/Reviewer notes/i)
      .fill("Verified GSTIN and factory license.");
    await page.getByRole("button", { name: "Approve & Verify" }).click();
    await expect(page.getByText(/Organization verified/i)).toBeVisible();

    // Job moderation queue
    await page.goto("/admin/jobs");
    await expect(
      page.getByRole("table").getByText("QC Chemist — Wet Lab").first(),
    ).toBeVisible();
    await page
      .locator("tr", { hasText: "QC Chemist — Wet Lab" })
      .getByRole("button", { name: "Inspect" })
      .click();
    await page
      .getByLabel("Moderation notes")
      .fill("Approved for Gujarat wet lab listings.");
    await page.getByRole("button", { name: "Approve & Publish" }).click();
    await expect(page.getByText("Job published live.")).toBeVisible();

    // Candidate discovery directory
    await page.goto("/admin/candidates");
    await expect(page.getByRole("table").getByText("Ravi Solanki").first()).toBeVisible();
    await page.getByLabel(/Search candidates/i).fill("Meera");
    await expect(page.getByRole("table").getByText("Meera Chauhan").first()).toBeVisible();

    // Audit logs viewer
    await page.goto("/admin/audit-logs");
    await expect(page.getByRole("heading", { name: "Audit Logs" })).toBeVisible();

    guard.assertClean();
  });
});
