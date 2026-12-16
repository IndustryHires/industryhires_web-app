import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/landing/hero";
import { BrowseJobs } from "@/components/landing/browse-jobs";
import { CorridorSection } from "@/components/landing/corridor-section";
import { ScreeningTimeline } from "@/components/landing/screening-timeline";
import { FeaturedJobs } from "@/components/landing/featured-jobs";
import { HomeFeedSkeleton } from "@/components/landing/home-feed-skeleton";
import { VerificationWorkflowDiagram } from "@/components/landing/diagrams";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/state-panel";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { listPublicJobs } from "@/lib/api/jobs";
import { images } from "@/lib/images";
import type { PublicJob, TaxonomyItem } from "@/lib/api/types";

const trustControls = [
  {
    num: "01",
    title: "Organization Verification Gate",
    body: "Every company and recruitment agency uploads verification documents for admin approval before publishing any role.",
  },
  {
    num: "02",
    title: "Job Moderation Before Listing",
    body: "Every submitted job passes through PENDING_REVIEW admin moderation before appearing on the public job board.",
  },
  {
    num: "03",
    title: "Resume Validation & Quarantine",
    body: "Resumes pass file-type validation, quarantine checks, and 120-second audit-logged download links.",
  },
  {
    num: "04",
    title: "Zero Unreleased Candidate Exposure",
    body: "Employers receive 404 on unreleased applications, and private admin notes are strictly omitted from employer views.",
  },
];

const registerCtas = [
  {
    role: "candidate",
    title: "Candidates",
    body: "Build your industrial profile, keep role-tailored resumes, and apply to verified Gujarat plant openings with consent.",
    action: "Register as Candidate",
    learnHref: "/candidates",
  },
  {
    role: "company",
    title: "Companies",
    body: "Verify your plant or factory, publish moderated roles, and review only admin-released shortlists.",
    action: "Register Company",
    learnHref: "/companies",
  },
  {
    role: "agency",
    title: "Recruitment Agencies",
    body: "Hire on confirmed client mandates with confidential client controls and screened candidate shortlists.",
    action: "Register Agency",
    learnHref: "/agencies",
  },
];

async function HeroSection() {
  let locations: TaxonomyItem[] = [];
  let departments: TaxonomyItem[] = [];

  try {
    const tax = await getTaxonomies();
    locations = tax.locations ?? [];
    departments = tax.departments ?? [];
  } catch {
    // Hero still works with designation search + quick filters when taxonomy is unavailable.
  }

  return <Hero locations={locations} departments={departments} />;
}

async function HomeFeed() {
  let locations: TaxonomyItem[] = [];
  let departments: TaxonomyItem[] = [];
  let industries: TaxonomyItem[] = [];
  let featured: PublicJob[] | undefined;

  try {
    const [tax, jobsRes] = await Promise.all([
      getTaxonomies(),
      listPublicJobs({ page: 1, limit: 6 }),
    ]);
    locations = tax.locations ?? [];
    departments = tax.departments ?? [];
    industries = tax.industries ?? [];
    featured = jobsRes.data;
  } catch {
    // Allow client FeaturedJobs to render fallback/retry cleanly if API is unreachable during build/SSR.
  }

  return (
    <>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
            <TableSkeleton rows={5} cols={4} />
          </div>
        }
      >
        <FeaturedJobs initialJobs={featured} />
      </Suspense>
      <BrowseJobs
        departments={departments}
        locations={locations}
        industries={industries}
      />
      <CorridorSection locations={locations} />
      <ScreeningTimeline />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<Hero />}>
          <HeroSection />
        </Suspense>
        <Suspense fallback={<HomeFeedSkeleton />}>
          <HomeFeed />
        </Suspense>

        {/* Dual Audience Editorial Split (Employers & Candidates) */}
        <section className="bg-canvas py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] space-y-16 px-4 sm:px-6 lg:space-y-20 lg:px-8">
            {/* Employer / Agency Row */}
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:col-span-6">
                <div className="aspect-[16/10] w-full">
                  <Image
                    src={images.employers}
                    alt="Plant operations leads reviewing distributed control system telemetry during a shift handover"
                    width={640}
                    height={400}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
                  For Plant HR &amp; Mandated Agencies
                </p>
                <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
                  Review shortlists, not raw inboxes.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                  Register your plant or mandated agency once, publish
                  moderated openings, and inspect only candidates explicitly
                  released by IndustryHires operations.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-text-secondary">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Organization verification required before live job publishing</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Agency mandate confirmation with confidential client-name toggle</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Built-in interview scheduling and hiring outcome ledger</span>
                  </li>
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild size="lg">
                    <Link href="/register?role=company">
                      Register Company
                      <ArrowRight size={15} weight="bold" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary">
                    <Link href="/register?role=agency">Register Agency</Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Candidate Row */}
            <div className="grid items-center gap-8 border-t border-border pt-16 lg:grid-cols-12 lg:gap-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
                  For Engineers &amp; Plant Professionals
                </p>
                <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
                  Your resume moves only with your consent.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                  Maintain role-tailored resumes, apply to verified Gujarat
                  plant openings with auditable consent, and track every stage
                  from submission to interview in one personal career dossier.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-text-secondary">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Up to 5 role-tailored resumes (PDF, DOC, DOCX) in your vault</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Per-application sharing consent (v1.0) and immutable resume snapshot</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                    <span>Transparent status timeline for screening, interviews, and outcomes</span>
                  </li>
                </ul>
                <div className="mt-7">
                  <Button asChild size="lg">
                    <Link href="/register?role=candidate">
                      Create Candidate Profile
                      <ArrowRight size={15} weight="bold" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="order-1 overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:order-2 lg:col-span-6">
                <div className="aspect-[16/10] w-full">
                  <Image
                    src={images.candidateEngineer}
                    alt="Industrial process engineer in safety gear inspecting plant instrumentation"
                    width={640}
                    height={400}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Verification & Trust Architecture Band (#E5E1D8 Compacted Sand) */}
        <section className="border-y border-border-strong/50 bg-subtle py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1280px] items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
                Verification &amp; Trust Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
                Built for auditability, not volume.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                Every control below is enforced directly at the IndustryHires
                API and operations workflow layer.
              </p>
              <div className="mt-6">
                <VerificationWorkflowDiagram />
              </div>
            </div>

            <ol className="divide-y divide-border-strong/50 border-y border-border-strong/50 lg:col-span-7">
              {trustControls.map((ctrl) => (
                <li key={ctrl.num} className="flex gap-4 py-4">
                  <span className="font-mono-code pt-0.5 text-xs font-medium text-accent">
                    {ctrl.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-text">
                      {ctrl.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                      {ctrl.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Closing Register CTAs */}
        <section className="bg-surface py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
                Get Started
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
                Ready to hire — or move — across Gujarat’s industrial belts?
              </h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {registerCtas.map((cta) => (
                <div
                  key={cta.role}
                  className="flex flex-col rounded-xl border border-border bg-canvas p-6 shadow-card"
                >
                  <h3 className="font-display text-xl text-text">{cta.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {cta.body}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                    <Button asChild size="md">
                      <Link href={`/register?role=${cta.role}`}>
                        {cta.action}
                        <ArrowRight size={14} weight="bold" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Link
                      href={cta.learnHref}
                      className="text-sm font-semibold text-accent hover:text-accent-hover"
                    >
                      Learn more
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>      </main>
      <SiteFooter />
    </div>
  );
}
