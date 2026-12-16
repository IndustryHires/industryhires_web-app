import { expect, test } from "@playwright/test";
import {
  attachRuntimeGuard,
  loginAsSeedRole,
  loginViaUi,
} from "../fixtures/auth.fixture";
import { mockR2Storage } from "../fixtures/r2-mock";
import { getSeedManifest } from "../fixtures/seed";

test.describe("Critical cross-role release gate & end-to-end hiring lifecycle", () => {
  test("candidate applies -> org blocked until admin screens & releases -> owning org schedules interview & selects -> unrelated org gets 404 -> candidate & audit log reflect full lifecycle", async ({
    browser,
  }) => {
    const { accounts, ids } = getSeedManifest();

    // 1) Candidate (Amit Desai) applies to Narmada's Shift Supervisor job
    const candCtx = await browser.newContext();
    const candPage = await candCtx.newPage();
    const candGuard = attachRuntimeGuard(candPage);
    await mockR2Storage(candPage);
    await loginAsSeedRole(candPage, "candidateAmit");

    await candPage.goto(`/jobs/${ids.jobShiftSupervisorId}/apply`);
    await expect(
      candPage.getByText("Shift Supervisor — Batch Production"),
    ).toBeVisible();
    await expect(candPage.getByText("Amit_Desai_CV.pdf")).toBeVisible();

    // Consent required
    await candPage.getByLabel(/consent to IndustryHires screening/i).check();
    await candPage.getByRole("button", { name: "Submit application" }).click();

    // Confirmation screen with link to track this application
    await expect(
      candPage.getByRole("heading", { name: "Application submitted" }),
    ).toBeVisible();
    await candPage.getByRole("link", { name: "Track this application" }).click();
    await candPage.waitForURL("**/candidate/applications/**");
    const appId =
      candPage.url().split("/candidate/applications/")[1]?.split("?")[0] ?? "";
    expect(appId).toBeTruthy();

    // Capture Amit's resume ID via API to verify pre-release org isolation on resume download too
    const resumeId = await candPage.evaluate(async () => {
      const token = sessionStorage.getItem("ih_access_token");
      const res = await fetch("/api/v1/resumes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      return json.data?.[0]?.id as string;
    });
    expect(resumeId).toBeTruthy();

    // 2) Owning Org (Narmada) MUST NOT see unreleased application or download resume (404)
    const orgCtx = await browser.newContext();
    const orgPage = await orgCtx.newPage();
    const orgGuard = attachRuntimeGuard(orgPage);
    await mockR2Storage(orgPage);
    await loginAsSeedRole(orgPage, "companyOwner");

    await orgPage.goto("/org/applications");
    await expect(orgPage.getByText("Amit Desai")).not.toBeVisible();

    const preReleaseAppStatus = await orgPage.evaluate(async (id) => {
      const token = sessionStorage.getItem("ih_access_token");
      const res = await fetch(`/api/v1/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.status;
    }, appId);
    expect(preReleaseAppStatus).toBe(404);

    const preReleaseResumeStatus = await orgPage.evaluate(
      async ({ rId, aId }) => {
        const token = sessionStorage.getItem("ih_access_token");
        const res = await fetch(
          `/api/v1/resumes/${rId}/download-url?applicationId=${aId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        return res.status;
      },
      { rId: resumeId, aId: appId },
    );
    expect(preReleaseResumeStatus).toBe(404);

    // 3) Admin screens Amit, adds internal note, shortlists, and releases
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    const adminGuard = attachRuntimeGuard(adminPage);
    await mockR2Storage(adminPage);
    await loginAsSeedRole(adminPage, "admin");

    await adminPage.goto(`/admin/screening/${appId}`);
    await expect(
      adminPage.getByRole("heading", { name: "Amit Desai" }),
    ).toBeVisible();

    // Add internal screening note
    await adminPage
      .getByLabel("Add internal note")
      .fill("Verified DCS/PLC shift leadership in Panoli; salary aligns with budget.");
    await adminPage.getByRole("button", { name: "Add note" }).click();
    await expect(
      adminPage.getByText("Verified DCS/PLC shift leadership in Panoli"),
    ).toBeVisible();

    // Save structured screening rubric as SHORTLISTED
    await adminPage.getByLabel(/Screening decision/i).selectOption("SHORTLISTED");
    await adminPage
      .getByLabel(/Relevant chemical \/ plant experience verified/i)
      .check();
    await adminPage
      .getByLabel(/Candidate availability & interest confirmed/i)
      .check();
    await adminPage.getByLabel(/Salary exp/i).fill("950000");
    await adminPage.getByLabel(/Notice/i).fill("30");
    await adminPage
      .getByLabel(/Screening summary/i)
      .fill("Strong technical fit for Ankleshwar batch production supervision.");
    await adminPage
      .getByRole("button", { name: "Save screening evaluation" })
      .click();
    await expect(adminPage.getByText("Screening evaluation saved.")).toBeVisible();

    // Explicitly release via ConfirmDialog
    await adminPage
      .getByRole("button", { name: /Release to Narmada Specialty Chem/i })
      .click();
    await adminPage.getByRole("button", { name: "Confirm release" }).click();
    await expect(
      adminPage.getByText("Application released to hiring organization."),
    ).toBeVisible();

    // 4) Unrelated Org (Gulfport Pigments) MUST STILL get 404 after release!
    const otherOrgCtx = await browser.newContext();
    const otherOrgPage = await otherOrgCtx.newPage();
    await loginViaUi(otherOrgPage, accounts.otherCompanyOwner, "/org");
    const otherOrgStatus = await otherOrgPage.evaluate(async (id) => {
      const token = sessionStorage.getItem("ih_access_token");
      const res = await fetch(`/api/v1/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.status;
    }, appId);
    expect(otherOrgStatus).toBe(404);
    await otherOrgCtx.close();

    // 5) Owning Org (Narmada) NOW sees Amit, internal admin notes are omitted, downloads resume, schedules interview & marks SELECTED
    await orgPage.goto(`/org/applications/${appId}`);
    await expect(
      orgPage.getByRole("heading", { name: "Amit Desai" }),
    ).toBeVisible();
    await expect(
      orgPage.getByText("Verified DCS/PLC shift leadership in Panoli"),
    ).not.toBeVisible();

    // Trigger resume download URL (writes RESUME_DOWNLOAD_URL_ISSUED audit log)
    const resumeDownloadOk = await orgPage.evaluate(
      async ({ rId, aId }) => {
        const token = sessionStorage.getItem("ih_access_token");
        const res = await fetch(
          `/api/v1/resumes/${rId}/download-url?applicationId=${aId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        return res.ok;
      },
      { rId: resumeId, aId: appId },
    );
    expect(resumeDownloadOk).toBe(true);

    // Schedule interview
    await orgPage.getByRole("button", { name: "Schedule Interview" }).click();
    await orgPage.getByLabel(/Date & time/i).fill("2026-12-20T10:30");
    await orgPage.getByLabel(/Interview mode/i).selectOption("IN_PERSON");
    await orgPage
      .getByLabel(/Location or meeting link/i)
      .fill("Narmada Plant Gate 2, GIDC Ankleshwar");
    await orgPage
      .getByRole("dialog")
      .getByRole("button", { name: "Confirm schedule" })
      .click();
    await expect(
      orgPage.getByText("Interview scheduled and candidate notified."),
    ).toBeVisible();

    // Record hiring outcome -> SELECTED
    await orgPage.getByLabel(/Outcome status/i).selectOption("SELECTED");
    await orgPage
      .getByLabel("Outcome notes")
      .fill("Selected after technical plant round; offer letter queued.");
    await orgPage.getByRole("button", { name: "Save hiring outcome" }).click();
    await expect(orgPage.getByText("Hiring outcome updated.")).toBeVisible();

    // 6) Candidate (Amit) sees updated SELECTED status, interview details & outcome (and NO internal admin notes)
    await candPage.goto(`/candidate/applications/${appId}`);
    await expect(
      candPage.getByText("Selected", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      candPage.getByText("Narmada Plant Gate 2, GIDC Ankleshwar"),
    ).toBeVisible();
    await expect(
      candPage.getByText("Verified DCS/PLC shift leadership in Panoli"),
    ).not.toBeVisible();

    // 7) Admin Audit Logs show APPLICATION_RELEASED and RESUME_DOWNLOAD_URL_ISSUED
    await adminPage.goto("/admin/audit-logs");
    await expect(
      adminPage.getByText("APPLICATION_RELEASED").first(),
    ).toBeVisible();
    await expect(
      adminPage.getByText("RESUME_DOWNLOAD_URL_ISSUED").first(),
    ).toBeVisible();

    candGuard.assertClean();
    orgGuard.assertClean();
    adminGuard.assertClean();

    await candCtx.close();
    await orgCtx.close();
    await adminCtx.close();
  });
});
