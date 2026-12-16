import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing candidates, verified companies, and mandated recruitment agencies on IndustryHires.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-accent">
          Platform Rules
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-text">
          Terms of Use
        </h1>
        <p className="mt-3 text-sm text-muted-fg">
          Effective date: December 2026 · IndustryHires
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary shadow-card sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-text">
              1. Candidate Responsibilities
            </h2>
            <p className="mt-2">
              Candidates must submit truthful experience, qualifications, and
              authentic resume files (PDF, DOC, or DOCX up to 5 MB). Submitting
              fraudulent credentials or unauthorized files may result in account
              suspension.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              2. Employer Verification &amp; Job Moderation
            </h2>
            <p className="mt-2">
              Companies and recruitment agencies must complete organization
              verification before submitting roles for moderation. Every role is
              reviewed by IndustryHires administrators prior to publication.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              3. Agency Mandate Compliance
            </h2>
            <p className="mt-2">
              Recruitment agencies must hold an active hiring mandate from the
              hiring company before submitting any job posting and must confirm
              mandate details on every role. Client confidentiality preferences
              are respected on public listings while verified internally.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-text">
              4. Proper Use of Released Profiles
            </h2>
            <p className="mt-2">
              Released candidate contact details and resumes may only be used to
              evaluate and interview the candidate for the specific released
              opening and may not be resold or redistributed to third parties.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
