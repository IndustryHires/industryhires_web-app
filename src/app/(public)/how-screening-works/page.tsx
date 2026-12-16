import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LockKey, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How Screening Works",
  description:
    "Step-by-step transparency into IndustryHires admin-gated screening, candidate consent, and employer release.",
};

const stages = [
  {
    step: "01",
    title: "Candidate applies with explicit consent",
    candidateView: "Selects a READY resume snapshot, reviews exact sharing consent wording, and receives instant application confirmation.",
    adminView: "Application enters the Needs Screening queue with immutable resume snapshot and consent log.",
    employerView: "Application remains completely hidden (404) until screening and explicit release.",
  },
  {
    step: "02",
    title: "Structured industrial screening",
    candidateView: "Status updates live to Under Screening on the candidate application timeline.",
    adminView: "Operations reviewer downloads resume, validates plant experience, salary expectation, notice period, and active interest, logging internal screening notes.",
    employerView: "Still hidden — zero unvetted resume noise reaches HR.",
  },
  {
    step: "03",
    title: "Explicit release to verified organization",
    candidateView: "Notified that the application is Shortlisted and released to the verified hiring team.",
    adminView: "Admin creates an auditable ApplicationRelease record (logged in Audit Logs) binding the candidate to the hiring organization.",
    employerView: "Candidate appears in Released Candidates with screening highlights and authorized resume download.",
  },
  {
    step: "04",
    title: "Interview scheduling & hiring outcome",
    candidateView: "Sees exact interview date, mode (In-Person, Phone, Video), location, and final selection outcome on the application detail page.",
    adminView: "Full lifecycle history and audit trail preserved end-to-end.",
    employerView: "Schedules interviews and records hiring outcomes (Selected, Joined, Rejected, Offer Declined) in one workspace.",
  },
];

export default function HowScreeningWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <section className="border-b border-border bg-surface py-14 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              <ShieldCheck size={14} weight="fill" aria-hidden="true" />
              Radical Transparency
            </span>
            <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-text sm:text-5xl">
              Every step between applying and joining — clearly defined.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
              Unlike open job boards that blast candidate CVs to unverified
              inboxes, IndustryHires enforces an auditable screening gate that
              protects candidate privacy and employer time.
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-[1200px] space-y-5 px-4 sm:px-6">
            {stages.map((s) => (
              <article
                key={s.step}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
              >
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono-code text-xs font-semibold text-accent">
                    STAGE {s.step}
                  </span>
                  <h2 className="font-display text-xl font-bold text-text">
                    {s.title}
                  </h2>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-border bg-canvas p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-text">
                      What the Candidate sees
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-fg">
                      {s.candidateView}
                    </p>
                  </div>
                  <div className="rounded-xl border border-accent/25 bg-accent-soft/40 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                      What IndustryHires does
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                      {s.adminView}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-canvas p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-text">
                      What the Employer sees
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-fg">
                      {s.employerView}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            {/* Consent & Privacy Callout */}
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-7 shadow-card md:flex-row md:items-center">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-trust-soft text-trust">
                  <LockKey size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-text">
                    Consent &amp; Audit Guarantees
                  </h2>
                  <p className="mt-1 max-w-xl text-sm text-muted-fg">
                    Every consent acceptance, screening release, and resume
                    download URL is logged with timestamps. Review our full{" "}
                    <Link href="/privacy" className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover">
                      Privacy &amp; Consent Policy
                    </Link>
                    .
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Button asChild size="md">
                  <Link href="/jobs">
                    Browse open roles
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="md" variant="secondary">
                  <Link href="/employers">Hire screened talent</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
