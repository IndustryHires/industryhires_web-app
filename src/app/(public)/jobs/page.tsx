import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsBrowser } from "@/components/jobs/jobs-browser";
import { PublicPage } from "@/components/public-page";

export const metadata: Metadata = {
  title: "Find jobs in chemical and manufacturing plants",
  description:
    "Open chemical, pharma and manufacturing jobs around the world. Every employer is checked and every job is reviewed.",
  alternates: { canonical: "/jobs" },
};

export default function JobsPage() {
  return (
    <PublicPage>
      <Suspense
        fallback={
          <div className="page-copy min-h-svh">
            <h1 className="display page-title">Find jobs</h1>
            <p className="page-lead">
              We check every employer and read every job before you see it.
            </p>
          </div>
        }
      >
        <JobsBrowser />
      </Suspense>
    </PublicPage>
  );
}
