import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

/** The width axis gives condensed headlines and normal body text from one file. */
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#eceef0",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: SITE_NAME }],
  },
  twitter: { card: "summary" },
  title: {
    default: "Vacenco: checked plant jobs worldwide",
    template: "%s · Vacenco",
  },
  description:
    "Chemical and manufacturing plant jobs around the world. Every employer is checked, every job is reviewed, and your resume is only shared if you are shortlisted.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${anek.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col bg-canvas font-sans text-text">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-cta focus:px-5 focus:py-3 focus:font-bold focus:text-cta-fg"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
