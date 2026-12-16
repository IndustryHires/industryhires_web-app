import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Privacy & Consent Policy",
  description:
    "How IndustryHires collects, screens, and shares candidate profiles and resumes only after explicit consent and admin release.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-accent">
          Trust &amp; Governance
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-text">
          Privacy &amp; Consent Policy
        </h1>
        <p className="mt-3 text-sm text-muted-fg">
          Effective date: December 2026 · IndustryHires Gujarat Industrial Recruitment Platform
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary shadow-card sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-text">
              1. Consent-Gated Application Sharing
            </h2>
            <p className="mt-2">
              When you apply to a published role on IndustryHires, we record an
              auditable consent entry confirming that you authorize our
              screening operations team to evaluate your application and release
              your profile and immutable resume snapshot to the relevant
              verified employer or mandated agency only if shortlisted.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              2. Private Resume Storage &amp; Time-Limited Access
            </h2>
            <p className="mt-2">
              Resumes and organization verification documents are stored in
              private object storage. Downloads require authentication,
              authorization checks, and short-lived presigned URLs, and every
              download issuance is recorded in our security audit log.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              3. Data Isolation Between Organizations
            </h2>
            <p className="mt-2">
              Employers and agencies cannot view candidate applications until an
              IndustryHires administrator explicitly creates a release record
              for that specific application and organization. Unrelated
              organizations never receive access to your profile or resume.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              4. Managing Your Data
            </h2>
            <p className="mt-2">
              You may update your industrial profile, preferences, or soft-delete
              profile resumes at any time from your{" "}
              <Link href="/candidate/profile" className="font-medium text-accent underline underline-offset-2">
                Candidate Portal
              </Link>
              . Existing submitted application snapshots remain intact for
              compliance and active hiring records.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
