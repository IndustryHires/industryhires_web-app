import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JobApplyCard } from "@/components/jobs/job-apply-card";
import { genderText, jobQualifications, jobSkills } from "@/components/jobs/job-facts";
import { PublicPage } from "@/components/public-page";
import { BackLink } from "@/components/ui/back-link";
import { Facts, Tags } from "@/components/ui/page";
import { ApiError } from "@/lib/api/client";
import { getPublicJob } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  employmentTypeLabel,
  formatShortDate,
  jobExperienceLabel,
  jobLocationLabel,
} from "@/lib/jobs-format";
import { departmentLabel, payRange } from "@/lib/labels";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const job = await getPublicJob(id);
    const title = `${job.title}, ${jobLocationLabel(job)}`;
    const description =
      job.description?.slice(0, 155) ||
      `Apply for ${job.title} in ${jobLocationLabel(job)} on Vacenco.`;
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
      job.description || `${job.title} at ${job.organization?.name ?? "a verified organization"}.`,
    identifier: { "@type": "PropertyValue", name: SITE_NAME, value: job.id },
    datePosted: job.publishedAt ?? job.createdAt,
    employmentType: SCHEMA_EMPLOYMENT_TYPE[job.employmentType ?? "FULL_TIME"] ?? "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.organization?.name ?? "Verified Organization",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location?.city ?? job.location?.name,
        ...(job.location?.state ? { addressRegion: job.location.state } : {}),
        ...(job.location?.country ? { addressCountry: job.location.country } : {}),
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

/** Same shape as the finished page, so nothing jumps when the job arrives. */
function JobDetailLoading() {
  const bar = "animate-pulse rounded-lg bg-(--btn-quiet)";
  return (
    <div role="status" className="min-h-screen pt-3">
      <span className="sr-only">Loading the job</span>
      <div className="px-2 pb-2 sm:px-3">
        <BackLink href="/jobs">All jobs</BackLink>
      </div>
      <div className="grid items-start gap-(--gap) lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="panel px-(--pad) pt-8 pb-9 lg:px-10 lg:pt-12">
          <div className={`${bar} h-14 w-3/4`} />
          <div className={`${bar} mt-6 h-7 w-1/3`} />
        </div>
        <div className="tile-body tone-black h-80! lg:row-span-2" />
        <div className="panel grid grid-cols-2 gap-x-8 gap-y-8 px-(--pad) py-9 sm:grid-cols-3 lg:px-10">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className={`${bar} h-10 w-32 max-w-full`} />
          ))}
        </div>
      </div>
    </div>
  );
}

async function JobDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let job;
  try {
    job = await getPublicJob(id);
  } catch (error) {
    // Only a missing job is "not found". If the API is down, offer a retry instead.
    if (error instanceof ApiError && error.status < 500) notFound();
    throw error;
  }

  const employer = job.organization;
  const skills = jobSkills(job);
  const qualifications = jobQualifications(job);

  return (
    <div className="pt-3">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJobPostingJsonLd(job)).replace(/</g, "\\u003c"),
        }}
      />
      <div className="px-2 pb-2 sm:px-3">
        <BackLink href="/jobs">All jobs</BackLink>
      </div>

      <div className="grid items-start gap-(--gap) lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_27rem]">
        <header className="panel px-(--pad) pt-8 pb-9 lg:px-10 lg:pt-12">
          <h1 className="display text-[clamp(2.5rem,4.6vw,5rem)] text-balance">{job.title}</h1>
          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xl">
            <span>{employer?.name ?? "Employer"}</span>
            {employer?.verificationStatus === "VERIFIED" && (
              <span className="rounded-full bg-trust-soft px-3 py-0.5 text-sm font-semibold text-trust">
                Verified {employer.type === "AGENCY" ? "agency" : "employer"}
              </span>
            )}
          </p>
          {employer?.type === "AGENCY" && (
            <p className="mt-1 text-lg text-text-secondary">
              {job.clientCompanyName
                ? `Hiring for ${job.clientCompanyName}`
                : "A recruitment agency is hiring for a client and keeps the client’s name private."}
            </p>
          )}
        </header>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full">
          <JobApplyCard
            jobId={job.id}
            pay={job.salaryDisclosed ? payRange(job.salaryMin, job.salaryMax) : null}
            closes={job.closingDate ? formatShortDate(job.closingDate) : null}
          />
        </div>

        <div className="grid min-w-0 gap-(--gap)">
          <section aria-label="Key facts" className="panel px-(--pad) py-8 lg:px-10">
            <Facts
              columns={3}
              className="gap-y-6 text-lg"
              items={[
                { label: "Location", value: jobLocationLabel(job) },
                { label: "Experience", value: jobExperienceLabel(job) },
                { label: "Type of job", value: employmentTypeLabel(job.employmentType) },
                { label: "Shift", value: job.shift },
                { label: "Department", value: departmentLabel(job.department?.name) },
                { label: "Industry", value: job.industry?.name },
                job.openings != null && { label: "Openings", value: job.openings },
                job.designation && job.designation !== job.title
                  ? { label: "Position", value: job.designation }
                  : null,
                {
                  label: "Posted",
                  value: (
                    <span data-visual-mask>
                      {formatShortDate(job.publishedAt ?? job.createdAt)}
                    </span>
                  ),
                },
                job.genderRequirement ? { label: "Who can apply", value: genderText(job) } : null,
              ]}
            />
          </section>

          <section className="panel px-(--pad) py-8 lg:px-10 lg:py-10">
            <h2 className="display text-3xl">The work</h2>
            <p className="mt-4 max-w-[68ch] text-lg whitespace-pre-line">
              {job.description || "The employer has not added a description."}
            </p>
          </section>

          {(skills.length > 0 || qualifications.length > 0) && (
            <section className="panel grid gap-8 px-(--pad) py-8 sm:grid-cols-2 lg:px-10 lg:py-10">
              <div>
                <h2 className="display mb-4 text-3xl">Skills</h2>
                <Tags items={skills} />
              </div>
              <div>
                <h2 className="display mb-4 text-3xl">Qualification</h2>
                <Tags items={qualifications} empty="Any qualification" />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PublicPage>
      <Suspense fallback={<JobDetailLoading />}>
        <JobDetailContent params={params} />
      </Suspense>
    </PublicPage>
  );
}
