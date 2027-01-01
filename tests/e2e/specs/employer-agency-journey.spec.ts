import { expect, test } from "@playwright/test";
import { attachRuntimeGuard, loginAsSeedRole } from "../fixtures/auth.fixture";
import { mockR2Storage } from "../fixtures/r2-mock";
import { getSeedManifest } from "../fixtures/seed";

test.describe("Employer & Agency workflows", () => {
  test("unverified company can submit verification document via R2 presign and is blocked from submitting jobs", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await mockR2Storage(page);
    await loginAsSeedRole(page, "unverifiedCompanyOwner");

    // Unverified banner appears on /org/jobs/new
    await page.goto("/org/jobs/new");
    await expect(
      page.getByText(/Organization verification required/i),
    ).toBeVisible();

    // Upload verification document on /org/verification
    await page.goto("/org/verification");
    await page.locator('input[type="file"]').setInputFiles({
      name: "dahej-gst-cert.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.concat([
        Buffer.from("%PDF-1.4\n% GST Cert\n"),
        Buffer.alloc(12_000, 0x20),
        Buffer.from("\n%%EOF\n"),
      ]),
    });
    await page
      .getByLabel("Verification notes")
      .fill("GSTIN 24AAACD1234E1Z5 attached");
    await page
      .getByRole("button", { name: "Submit for admin verification" })
      .click();
    await expect(
      page.getByText(/Verification submitted for admin review/i),
    ).toBeVisible();

    guard.assertClean();
  });

  test("verified company edits draft job, submits, pauses & manages team members", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const { ids } = getSeedManifest();
    await loginAsSeedRole(page, "companyOwner");

    // Update org profile
    await page.goto("/org/profile");
    await page
      .getByLabel("About the organization")
      .fill(
        "ISO 9001 & 14001 specialty chemical manufacturing facility in Ankleshwar GIDC.",
      );
    await page.getByRole("button", { name: "Save organization profile" }).click();
    await expect(page.getByText("Organization profile updated.")).toBeVisible();

    // Edit existing draft job & submit for review
    await page.goto(`/org/jobs/${ids.jobDraftId}/edit`);
    await expect(page.getByLabel("Job title")).toHaveValue(
      "Mechanical Maintenance Engineer",
    );
    await page
      .getByLabel("Job title")
      .fill("Senior Mechanical Maintenance Engineer");
    // The seeded draft has no HR contact, which is required before submitting.
    await page.getByLabel("HR contact name").fill("Meera Shah");
    await page.getByLabel("HR contact email").fill("hr@example.com");
    await page.getByRole("button", { name: "Save & submit for review" }).click();
    await page.waitForURL(`**/org/jobs/${ids.jobDraftId}`);
    await expect(
      page.getByRole("heading", {
        name: "Senior Mechanical Maintenance Engineer",
      }),
    ).toBeVisible();

    // Pause a published job (via ConfirmDialog)
    await page.goto(`/org/jobs/${ids.jobWarehouseId}`);
    await page.getByRole("button", { name: "Pause" }).click();
    await page.getByRole("button", { name: "Pause role" }).click();
    await expect(page.getByText("Job paused.")).toBeVisible();

    // Team management: invite recruiter (existing user or new email inline)
    await page.goto("/org/members");
    await expect(
      page.getByRole("table").getByText("recruiter@narmada-chem.demo").first(),
    ).toBeVisible();
    const newRecruiterEmail = `plant.hr.${Date.now()}@narmada-chem.demo`;
    await page.getByLabel("Colleague email").fill(newRecruiterEmail);
    await page.getByRole("button", { name: "Invite member" }).click();
    await expect(
      page.getByRole("table").getByText(newRecruiterEmail).first(),
    ).toBeVisible();

    guard.assertClean();
  });

  test("verified agency requires mandate confirmation before saving an agency role", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    await loginAsSeedRole(page, "agencyOwner");

    await page.goto("/org/jobs/new");
    await expect(
      page.getByRole("heading", { name: /Agency Client & Mandate/i }),
    ).toBeVisible();

    await page.getByLabel("Job title").fill("Process Safety Lead — Panoli");
    await page.getByLabel("Designation").fill("Process Safety Lead");
    await page
      .getByLabel(/Role description & plant responsibilities/i)
      .fill(
        "Lead HAZOP studies, process safety audits, and PSM compliance across continuous chemical units in Panoli GIDC.",
      );
    // Every field required for submission, so only the mandate check can block it.
    await page.getByLabel("Estate").selectOption({ label: "Panoli" });
    await page.getByLabel("Department").selectOption({ label: "EHS/Safety" });
    await page.getByLabel("Industry").selectOption({ label: "Specialty Chemicals" });
    await page.getByLabel("Least experience (years)").fill("5");
    await page.getByRole("group", { name: "Required job skills" })
      .getByRole("button", { name: "Process Safety" }).click();
    await page.getByRole("group", { name: "Job qualifications" })
      .getByRole("button", { name: "B.E." }).click();
    const closing = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    await page.getByLabel("Closing date").fill(closing);
    await page.getByLabel("HR contact name").fill("Meera Shah");
    await page.getByLabel("HR contact email").fill("hr@example.com");
    await page
      .getByRole("textbox", { name: "Client company name" })
      .fill("Bharuch Fluorochem Ltd");
    await page.getByLabel("Agency contact person").fill("Rohan Desai");

    // Attempt submit for moderation without confirming mandate -> validation error
    await page.getByRole("button", { name: "Save & submit for review" }).click();
    await expect(
      page.getByText(/Agencies must confirm an active hiring mandate/i),
    ).toBeVisible();

    // Confirm mandate -> succeeds
    await page.getByLabel(/confirm our agency holds an active/i).check();
    await page.getByRole("button", { name: "Save & submit for review" }).click();
    await page.waitForURL((url) =>
      /\/org\/jobs\/[0-9a-f-]+$/i.test(url.pathname),
    );
    await expect(
      page.getByRole("heading", { name: "Process Safety Lead — Panoli" }),
    ).toBeVisible();

    guard.assertClean();
  });
});
