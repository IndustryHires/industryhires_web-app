import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Briefcase,
  Buildings,
  Clock,
  CurrencyInr,
  MapPin,
  SealCheck,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JobApplyCard } from "@/components/jobs/job-apply-card";
import { getPublicJob } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  employmentTypeLabel,
  formatShortDate,
  jobExperienceLabel,
  jobLocationLabel,
  jobSalaryLabel,
} from "@/lib/jobs-format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const job = await getPublicJob(id);
    const title = `${job.title} — ${jobLocationLabel(job)}`;
    const description =
      job.description?.slice(0, 155) ||
      `Apply for ${job.title} in ${jobLocationLabel(job)} via IndustryHires screened recruitment.`;
    return {
      title,
      description,
      alternates: { canonical: `/jobs/${id}` },
      openGraph: {
        type: "website",
        siteName: SITE_NAME,
        url: `/jobs/${id}`,
        title: `${title} · ${SITE_NAME}`,
        description,
        images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: SITE_NAME }],
      },
      twitter: { card: "summary", title, description },
    };
  } catch {
    return { title: "Role details" };
  }
}

const SCHEMA_EMPLOYMENT_TYPE: Record<string, string> = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACT: "CONTRACTOR",
  TEMPORARY: "TEMPORARY",
  INTERN: "INTERN",
};

function buildJobPostingJsonLd(job: PublicJob) {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description:
      job.description ||
      `${job.title} at ${job.organization?.name ?? "a verified organization"}.`,
    identifier: { "@type": "PropertyValue", name: SITE_NAME, value: job.id },
    datePosted: job.publishedAt ?? job.createdAt,
    employmentType:
      SCHEMA_EMPLOYMENT_TYPE[job.employmentType ?? "FULL_TIME"] ?? "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.organization?.name ?? "Verified Organization",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location?.name,
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
    directApply: false,
    url: `${SITE_URL}/jobs/${job.id}`,
  };

  if (job.closingDate) jsonLd.validThrough = job.closingDate;
  if (job.industry?.name) jsonLd.industry = job.industry.name;
  if (job.experienceMinYears != null) {
    jsonLd.experienceRequirements = {
      "@type": "OccupationalExperienceRequirements",
      monthsOfExperience: job.experienceMinYears * 12,
    };
  }
  if (job.salaryDisclosed && (job.salaryMin != null || job.salaryMax != null)) {
    jsonLd.baseSalary = {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: {
        "@type": "QuantitativeValue",
        ...(job.salaryMin != null ? { minValue: job.salaryMin } : {}),
        ...(job.salaryMax != null ? { maxValue: job.salaryMax } : {}),
        unitText: "YEAR",
      },
    };
  }
  return jsonLd;
}

async function JobDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let job;
  try {
    job = await getPublicJob(id);
  } catch {
    notFound();
  }

  const salary = jobSalaryLabel(job);
  const skills = (job.skills ?? [])
    .map((s) => s.skill)
    .filter((x): x is { id: string; name: string } => Boolean(x));
  const qualifications = (job.qualifications ?? [])
    .map((q) => q.qualification)
    .filter((x): x is { id: string; name: string } => Boolean(x));

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJobPostingJsonLd(job)).replace(/</g, "\\u003c"),
        }}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted-fg">
        <Link href="/jobs" className="hover:text-text">
          Open roles
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text">{job.title}</span>
      </nav>

      {/* Structured Header Card */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            {job.organization?.verificationStatus === "VERIFIED" && (
              <SealCheck size={16} weight="fill" className="text-trust" aria-label="Verified organization" />
            )}
            <span>{job.organization?.name ?? "Verified Organization"}</span>
          </span>
          {job.organization?.type && (
            <span className="rounded-full border border-border bg-subtle px-2 py-0.5 text-[11px] text-muted-fg">
              {job.organization.type === "AGENCY" ? "Mandated Agency" : "Direct Employer"}
            </span>
          )}
          {job.clientCompanyName && (
            <span className="text-muted-fg">
              · Hiring for <strong className="text-text">{job.clientCompanyName}</strong>
            </span>
          )}
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {job.title}
        </h1>
        {job.designation && job.designation !== job.title && (
          <p className="mt-1 text-sm text-muted-fg">{job.designation}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-text-secondary">
            <MapPin size={14} className="text-accent" aria-hidden="true" />
            {jobLocationLabel(job)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-text-secondary tabular-nums">
            <Briefcase size={14} className="text-accent" aria-hidden="true" />
            {jobExperienceLabel(job)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-text-secondary">
            <Clock size={14} className="text-accent" aria-hidden="true" />
            {employmentTypeLabel(job.employmentType)}
            {job.shift ? ` · ${job.shift}` : ""}
          </span>
          {job.openings != null && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-text-secondary tabular-nums">
              <Users size={14} className="text-accent" aria-hidden="true" />
              {job.openings} opening{job.openings === 1 ? "" : "s"}
            </span>
          )}
          {job.department?.name && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-text-secondary">
              <Buildings size={14} className="text-accent" aria-hidden="true" />
              {job.department.name}
            </span>
          )}
          {salary && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-trust/25 bg-trust-soft px-3 py-1.5 font-semibold text-trust tabular-nums">
              <CurrencyInr size={14} aria-hidden="true" />
              {salary}
            </span>
          )}
        </div>
      </section>

      {/* Two-Column Body */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
            <h2 className="font-display text-lg font-bold text-text">The role</h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
              {job.description || "Detailed role description provided during screening."}
            </div>

            {skills.length > 0 && (
              <div className="mt-7 border-t border-border pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
                  Required skills
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full border border-border bg-subtle px-3 py-1 text-xs font-medium text-text"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {qualifications.length > 0 && (
              <div className="mt-6 border-t border-border pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
                  Qualifications
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-text-secondary">
                  {qualifications.map((q) => (
                    <li key={q.id}>{q.name}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.genderRequirement && (
              <div className="mt-6 border-t border-border pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
                  Gender requirement
                </h3>
                <p className="mt-3 text-sm text-text-secondary">
                  {job.genderRequirement.replace(/_/g, " ")}
                  {job.genderRequirementNote ? ` — ${job.genderRequirementNote}` : ""}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              How IndustryHires handles your application
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-fg">
              After you submit your application, an IndustryHires operations
              reviewer screens your fit against plant requirements and
              experience criteria. Your resume and contact details are released
              to {job.organization?.name ?? "the hiring organization"} only if
              shortlisted.
            </p>
            <Link
              href="/how-screening-works"
              className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
            >
              Learn more about screening &amp; consent
            </Link>
          </section>
        </div>

        <JobApplyCard
          jobId={job.id}
          jobTitle={job.title}
          closingDate={job.closingDate ? formatShortDate(job.closingDate) : null}
        />
      </div>
    </div>
  );
}

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
              <div className="h-56 animate-pulse rounded-2xl border border-border bg-surface" />
            </div>
          }
        >
          <JobDetailContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
