import type { Page } from "@playwright/test";

/**
 * Intercepts deterministic R2 mock URLs emitted by the backend when
 * NODE_ENV=test and E2E_MOCK_R2=1 so browser uploads and downloads never
 * touch external Cloudflare R2 buckets.
 */
export async function mockR2Storage(page: Page) {
  await page.route("https://r2-mock.local/**", async (route) => {
    const method = route.request().method();
    if (method === "PUT") {
      await route.fulfill({
        status: 200,
        headers: {
          "access-control-allow-origin": "*",
          etag: '"e2e-mock-etag"',
        },
        body: "",
      });
      return;
    }
    if (method === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, PUT, OPTIONS",
          "access-control-allow-headers": "*",
        },
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/pdf",
      body: "%PDF-1.4\n% E2E mock document\n%%EOF\n",
    });
  });
}
