import { expect, test } from "@playwright/test";
import {
  attachRuntimeGuard,
  loginAsSeedRole,
  loginViaUi,
} from "../fixtures/auth.fixture";
import { getSeedManifest } from "../fixtures/seed";

test.describe("Authentication, recovery & role-based access control", () => {
  test("login rejects bad credentials, disabled accounts, and supports ?next= redirect & logout", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const { accounts } = getSeedManifest();

    // Unauthenticated access to protected route redirects to /login?next=...
    await page.goto("/candidate/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fcandidate%2Fprofile/);

    // Invalid password shows error alert
    await page.getByLabel("Email address").fill(accounts.candidateRavi.email);
    await page.getByLabel(/^Password/i).fill("WrongPassword123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    // Disabled user shows error
    await page.getByLabel("Email address").fill(accounts.disabledUser.email);
    await page.getByLabel(/^Password/i).fill(accounts.disabledUser.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    // Valid candidate login follows ?next= back to /candidate/profile
    await page.getByLabel("Email address").fill(accounts.candidateRavi.email);
    await page.getByLabel(/^Password/i).fill(accounts.candidateRavi.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/candidate/profile");
    await expect(
      page.getByRole("heading", { name: /Profile & Preferences/i }),
    ).toBeVisible();

    // Reload preserves authenticated session via silent refresh
    await page.reload();
    await expect(
      page.getByRole("heading", { name: /Profile & Preferences/i }),
    ).toBeVisible();

    // Logout revokes session and redirects to /login
    await page.getByRole("button", { name: "User account menu" }).click();
    await page.getByRole("menuitem", { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === "/login");

    guard.assertClean();
  });

  test("candidate registration happy path + duplicate email error", async ({ page }) => {
    const guard = attachRuntimeGuard(page);
    const uniqueEmail = `e2e.cand.${Date.now()}@example.com`;

    await page.goto("/register");
    await page.getByLabel("Full name").fill("Kiran Patel");
    await page.getByLabel("Email address").fill(uniqueEmail);
    await page.getByLabel(/^Password/i).fill("StrongPass123!");
    await page.getByRole("button", { name: "Create candidate account" }).click();

    await page.waitForURL("**/candidate");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kiran Patel");

    // Sign out then attempt duplicate registration -> 409 error
    await page.getByRole("button", { name: "User account menu" }).click();
    await page.getByRole("menuitem", { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === "/login");

    await page.goto("/register");
    await page.getByLabel("Full name").fill("Kiran Duplicate");
    await page.getByLabel("Email address").fill(uniqueEmail);
    await page.getByLabel(/^Password/i).fill("StrongPass123!");
    await page.getByRole("button", { name: "Create candidate account" }).click();
    await expect(page.getByText(/already registered/i)).toBeVisible();

    guard.assertClean();
  });

  test("forgot password, reset password & verify email flows handle invalid tokens gracefully", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);

    await page.goto("/forgot-password");
    await page.getByLabel("Email address").fill("ravi.solanki@demo.industryhires.local");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/password reset instructions have been sent/i)).toBeVisible();

    await page.goto("/reset-password");
    await expect(page.getByText(/Missing reset token/i)).toBeVisible();

    await page.goto("/verify-email?token=invalid-test-token-12345");
    await expect(page.getByRole("alert").first()).toBeVisible();

    guard.assertClean();
  });

  test("RBAC prevents cross-role portal access across Candidate, Org Recruiter, and Admin", async ({
    page,
  }) => {
    const guard = attachRuntimeGuard(page);
    const { accounts } = getSeedManifest();

    // Candidate cannot open /org or /admin
    await loginAsSeedRole(page, "candidateRavi");
    await page.goto("/org");
    await page.waitForURL("**/candidate");
    await page.goto("/admin");
    await page.waitForURL("**/candidate");

    // Org recruiter cannot open /candidate or /admin, and sees read-only org profile
    await page.context().clearCookies();
    await page.evaluate(() => sessionStorage.clear());
    await loginViaUi(page, accounts.companyRecruiter, "/org");
    await page.goto("/admin");
    await page.waitForURL("**/org");
    await page.goto("/org/profile");
    await expect(page.getByText(/Recruiter/i)).toBeVisible();
    await expect(page.getByLabel("Organization name")).toBeDisabled();

    // Admin cannot open /org or /candidate
    await page.context().clearCookies();
    await page.evaluate(() => sessionStorage.clear());
    await loginAsSeedRole(page, "admin");
    await page.goto("/org");
    await page.waitForURL("**/admin");

    guard.assertClean();
  });
});
