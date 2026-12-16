import { expect, type Page } from "@playwright/test";
import { setThemeMode } from "./auth.fixture";

const FREEZE_CSS = `
  *, *::before, *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    caret-color: transparent !important;
    scroll-behavior: auto !important;
  }
`;

export async function prepareVisualPage(
  page: Page,
  options: {
    url: string;
    theme: "light" | "dark";
    viewport: { width: number; height: number };
    waitForText?: string;
  },
) {
  await page.setViewportSize(options.viewport);
  await page.addInitScript((mode) => {
    window.localStorage.setItem("ih-theme", mode);
  }, options.theme);

  await page.goto(options.url, { waitUntil: "networkidle" });
  await setThemeMode(page, options.theme);
  await page.addStyleTag({ content: FREEZE_CSS });

  if (options.waitForText) {
    await expect(page.getByText(options.waitForText).first()).toBeVisible({
      timeout: 12_000,
    });
  }

  // Wait for fonts and visible images to finish decoding
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }),
    );
  });

  // Wait until any animate-pulse skeletons have settled
  await page.waitForFunction(
    () => document.querySelectorAll(".animate-pulse").length === 0,
    { timeout: 10_000 },
  ).catch(() => {});
}

export async function assertVisualSnapshot(page: Page, name: string) {
  const masked = page.locator("[data-visual-mask], time");
  await expect(page).toHaveScreenshot(`${name}.png`, {
    fullPage: true,
    animations: "disabled",
    mask: [masked],
    maxDiffPixelRatio: 0.02,
  });
}
