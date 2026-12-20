import { expect, type Page } from "@playwright/test";
import { getSeedManifest, type SeedManifest } from "./seed";

export type SeedRoleKey = keyof SeedManifest["accounts"];

export type RuntimeGuard = {
  pageErrors: string[];
  hydrationWarnings: string[];
  serverErrors: string[];
  assertClean: () => void;
};

/**
 * Attaches listeners to fail on uncaught JS errors, React hydration warnings,
 * and unexpected 5xx API responses.
 */
export function attachRuntimeGuard(page: Page): RuntimeGuard {
  const pageErrors: string[] = [];
  const hydrationWarnings: string[] = [];
  const serverErrors: string[] = [];

  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  page.on("console", (msg) => {
    const text = msg.text();
    if (
      msg.type() === "error" &&
      /hydration|did not match|Minified React error #418|#423|#425/i.test(text)
    ) {
      hydrationWarnings.push(text);
    }
  });

  page.on("response", (res) => {
    if (res.url().includes("/api/v1/") && res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    pageErrors,
    hydrationWarnings,
    serverErrors,
    assertClean() {
      expect(pageErrors, "Uncaught page errors").toEqual([]);
      expect(hydrationWarnings, "React hydration warnings").toEqual([]);
      expect(serverErrors, "Unexpected 5xx API responses").toEqual([]);
    },
  };
}

/**
 * Logs in via the real UI form on /login and waits for the role portal redirect.
 */
export async function loginViaUi(
  page: Page,
  account: { email: string; password: string },
  expectedPathPrefix?: string,
) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(account.email);
  await page.getByLabel(/^Password/i).fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  if (expectedPathPrefix) {
    await page.waitForURL((url) => url.pathname.startsWith(expectedPathPrefix), {
      timeout: 15_000,
    });
  } else {
    await page.waitForURL((url) => url.pathname !== "/login", {
      timeout: 15_000,
    });
  }
}

export async function loginAsSeedRole(page: Page, roleKey: SeedRoleKey) {
  const manifest = getSeedManifest();
  const account = manifest.accounts[roleKey];
  const expected =
    roleKey === "admin" ? "/admin" : roleKey.startsWith("candidate") ? "/candidate" : "/org";
  await loginViaUi(page, account, expected);
}

/**
 * Fast API login directly inside browser context (sets HttpOnly refresh cookie +
 * sessionStorage tokens identically to AuthProvider) for non-auth visual/a11y specs.
 */
export async function apiLoginInBrowser(page: Page, roleKey: SeedRoleKey) {
  const manifest = getSeedManifest();
  const account = manifest.accounts[roleKey];
  await page.goto("/login");
  const ok = await page.evaluate(async (creds) => {
    const csrf = await fetch("/api/v1/auth/csrf", { credentials: "include" });
    const { csrfToken } = (await csrf.json()).data;
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify(creds),
    });
    if (!res.ok) return false;
    const json = await res.json();
    const d = json.data;
    sessionStorage.setItem("ih_access_token", d.accessToken);
    sessionStorage.setItem("ih_csrf_token", d.csrfToken);
    sessionStorage.setItem("ih_user", JSON.stringify(d.user));
    return true;
  }, account);
  expect(ok, `API login failed for ${roleKey}`).toBe(true);
}

export async function setThemeMode(page: Page, theme: "light" | "dark") {
  await page.evaluate((mode) => {
    localStorage.setItem("ih-theme", mode);
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.colorScheme = mode;
  }, theme);
}
