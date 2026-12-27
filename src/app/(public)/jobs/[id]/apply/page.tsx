import type { Metadata } from "next";
import { PublicPage } from "@/components/public-page";
import { ApplyScreen } from "./apply-screen";

export const metadata: Metadata = {
  title: "Apply for a job",
  robots: { index: false },
};

export default function ApplyJobPage() {
  return (
    <PublicPage className="mx-auto w-full max-w-4xl pt-4!">
      <ApplyScreen />
    </PublicPage>
  );
}
