import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsBrowser } from "@/components/jobs/jobs-browser";
import { PublicPage } from "@/components/public-page";

export const metadata: Metadata = {
  title: "Find jobs in chemical and manufacturing plants",
  description:
    "Find industrial job opportunities across India’s industrial locations. Search by title, keyword or your current location.",
  alternates: { canonical: "/jobs" },
};

export default function JobsPage() {
  return (
    <PublicPage>
      <Suspense
        fallback={
          <div className="job-board min-h-svh">
            <h1 className="display section-title">Find Jobs</h1>
            <p className="board-note">
              Find industrial job opportunities across India’s industrial locations.
            </p>
          </div>
        }
      >
        <JobsBrowser />
      </Suspense>
    </PublicPage>
  );
}
