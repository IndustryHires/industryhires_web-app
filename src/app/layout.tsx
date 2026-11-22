import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans } from "next/font/google";
import { AuthProvider } from "@/components/auth/auth-provider";
import { GrainOverlay } from "@/components/grain-overlay";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IndustryHires — Industrial hiring for Gujarat",
    template: "%s · IndustryHires",
  },
  description:
    "Industrial job portal for Gujarat’s chemical belts. Applications are screened by IndustryHires before employers see them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${ibmPlexSans.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-paper font-sans text-ink">
        <GrainOverlay />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
