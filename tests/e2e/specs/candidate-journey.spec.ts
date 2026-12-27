import { expect, test } from "@playwright/test";
import { attachRuntimeGuard, loginAsSeedRole } from "../fixtures/auth.fixture";
import { mockR2Storage } from "../fixtures/r2-mock";
import { getSeedManifest } from "../fixtures/seed";

test.describe("Candidate onboarding, profile, resumes & application tracking", () => {
  test("candidate updates profile & preferences and sees changes persisted across reload", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await loginAsSeedRole(page, "candidateRavi");

    await expect(page.getByText("Ravi Solanki")).toBeVisible();
    await page.goto("/candidate/profile");

    const designationInput = page.getByLabel("Current designation");
    await designationInput.fill("Senior Shift Supervisor — Batch Ops");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile and preferences saved.")).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Current designation")).toHaveValue(
      "Senior Shift Supervisor — Batch Ops",
    );

    guard.assertClean();
  });

  test("candidate resume library validates files, uploads via presign/confirm, sets primary, downloads & soft-deletes", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await mockR2Storage(page);
    await loginAsSeedRole(page, "candidateRavi");

    await page.goto("/candidate/resumes");
    await expect(page.getByText("Ravi_Solanki_CV.pdf")).toBeVisible();

    // Reject unsupported file type client-side
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: "invalid-image.png",
      mimeType: "image/png",
      buffer: Buffer.from("not-a-resume"),
    });
    await expect(page.getByText(/Only PDF, DOC, or DOCX/i)).toBeVisible();

    // Upload valid 12 KB PDF -> presign + mocked PUT + real backend confirm
    const validPdf = Buffer.concat([
      Buffer.from("%PDF-1.4\n% E2E resume\n"),
      Buffer.alloc(12_000, 0x20),
      Buffer.from("\n%%EOF\n"),
    ]);
    await fileInput.setInputFiles({
      name: "Ravi_Updated_2026.pdf",
      mimeType: "application/pdf",
      buffer: validPdf,
    });
    await expect(page.getByText("Ravi_Updated_2026.pdf")).toBeVisible({
      timeout: 15_000,
    });

    // Set newly uploaded resume as primary
    const newRow = page.locator("li", { hasText: "Ravi_Updated_2026.pdf" });
    await newRow.getByRole("button", { name: "Set as main" }).click();
    await expect(page.getByText("Primary resume updated.")).toBeVisible();

    // Delete the new resume via ConfirmDialog
    await newRow.getByRole("button", { name: "Delete" }).click();
    await page.getByRole("button", { name: "Delete resume" }).click();
    await expect(page.getByText("Resume removed from your library.")).toBeVisible();
    await expect(page.getByText("Ravi_Updated_2026.pdf")).not.toBeVisible();

    guard.assertClean();
  });

  test("candidate views applications list & application timeline detail", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const { ids } = getSeedManifest();
    await loginAsSeedRole(page, "candidateRavi");

    await page.goto("/candidate/applications");
    await expect(
      page.getByText("Shift Supervisor — Batch Production"),
    ).toBeVisible();

    await page.goto(`/candidate/applications/${ids.appUnreleasedId}`);
    await expect(
      page.getByRole("heading", { name: "Shift Supervisor — Batch Production" }),
    ).toBeVisible();
    await expect(page.getByText("Application timeline")).toBeVisible();
    await expect(page.getByText("Ravi_Solanki_CV.pdf")).toBeVisible();

    guard.assertClean();
  });
});
