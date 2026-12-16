import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const API_PORT = Number(process.env.E2E_API_PORT ?? 5001);
const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 3010);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${WEB_PORT}`;
const API_URL = `http://127.0.0.1:${API_PORT}`;
const BACKEND_DIR = path.resolve(
  process.cwd(),
  process.env.E2E_BACKEND_DIR ?? "../IndustryHires",
);

export default defineConfig({
  testDir: "./tests/e2e/specs",
  snapshotPathTemplate:
    "{testDir}/../__snapshots__/{testFilePath}/{arg}{ext}",
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  globalSetup: "./tests/e2e/fixtures/global-setup.ts",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: [
    {
      command: "node dist/server.js",
      cwd: BACKEND_DIR,
      url: `${API_URL}/health`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        NODE_ENV: "test",
        E2E_MOCK_R2: "1",
        PORT: String(API_PORT),
        DATABASE_URL:
          process.env.E2E_DATABASE_URL ??
          "postgresql://industryhires:industryhires@localhost:5433/industryhires_test?schema=public",
        DIRECT_URL:
          process.env.E2E_DATABASE_URL ??
          "postgresql://industryhires:industryhires@localhost:5433/industryhires_test?schema=public",
        FRONTEND_URL: BASE_URL,
        BACKEND_URL: API_URL,
        ACCESS_TOKEN_SECRET: "test-access-token-secret-min-32-chars!!",
        ACCESS_TOKEN_TTL: "15m",
        REFRESH_TOKEN_TTL: "7d",
        COOKIE_SECURE: "false",
        COOKIE_SAME_SITE: "lax",
        ADMIN_SEED_EMAIL: "admin@industryhires.local",
        ADMIN_SEED_PASSWORD: "ChangeMeAdmin123!",
      },
    },
    {
      command: `npx next start -p ${WEB_PORT}`,
      cwd: process.cwd(),
      url: BASE_URL,
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        NODE_ENV: "production",
        API_PROXY_TARGET: API_URL,
        NEXT_PUBLIC_API_URL: "/api/v1",
      },
    },
  ],
  projects: [
    {
      name: "e2e",
      testMatch:
        /(public-navigation|auth-and-rbac|candidate-journey|employer-agency-journey|admin-operations|release-lifecycle)\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "responsive",
      testMatch: /responsive\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "a11y",
      testMatch: /accessibility\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "visual",
      testMatch: /visual-regression\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
