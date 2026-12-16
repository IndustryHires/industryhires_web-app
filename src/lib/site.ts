export const SITE_NAME = "IndustryHires";

/** Canonical public origin. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://industryhires.com"
).replace(/\/$/, "");

/** Public contact inbox. Override with NEXT_PUBLIC_SUPPORT_EMAIL once the real mailbox exists. */
export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@industryhires.com";
