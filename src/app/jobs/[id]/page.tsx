import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { getPublicJob } from "@/lib/api/jobs";
import { ApiError } from "@/lib/api/client";
import { jobExperienceLabel, jobLocationLabel } from "@/lib/jobs-format";

type Props = { params: Promise<{ id: string }> };

export default function JobDetailPage({ params }: Props) {
  return (
    <>
      <SiteHeader />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
            <div className="h-8 w-48 animate-pulse rounded-[4px] bg-mist" />
            <div className="mt-6 h-12 w-2/3 animate-pulse rounded-[4px] bg-mist" />
          </main>
        }
      >
        <JobDetailBody params={params} />
      </Suspense>
    </>
  );
}

async function JobDetailBody({ params }: Props) {
  const { id } = await params;
  let job;
  try {
    job = await getPublicJob(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
  if (!job || job.status !== "PUBLISHED") notFound();

  const requirements =
    job.qualifications?.map((q) => q.qualification?.name).filter(Boolean) as
      | string[]
      | undefined;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/jobs" className="text-sm font-semibold underline-offset-4 hover:underline">
        ← All open roles
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <article>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
            {job.industry?.name ?? "Industry"} · {job.department?.name ?? "Department"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{job.title}</h1>
          <p className="mt-2 text-lg font-medium">
            {job.organization?.name ?? "Organisation"}
          </p>
          <p className="mt-1 text-mute">
            {jobLocationLabel(job)} · {jobExperienceLabel(job)}
          </p>

          <section className="mt-8">
            <h2 className="font-display text-2xl font-bold">The role</h2>
            <p className="mt-3 max-w-2xl whitespace-pre-wrap leading-relaxed text-ink/90">
              {job.description || "Details will be confirmed with the hiring team."}
            </p>
          </section>

          {requirements && requirements.length > 0 ? (
            <section className="mt-8">
              <h2 className="font-display text-2xl font-bold">Qualifications</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-ink/90">
                {requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        <aside className="h-fit rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard lg:sticky lg:top-24">
          <StatusBadge tone="trust">Admin-screened applications</StatusBadge>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
            Apply through IndustryHires
          </h2>
          <p className="mt-2 text-sm text-mute">
            You apply once. Our team reviews your profile before this employer can see it.
          </p>
          <dl className="mt-5 space-y-2 text-sm">
            {job.closingDate ? (
              <div className="flex justify-between gap-4 border-b border-mist py-2">
                <dt className="text-mute">Closes</dt>
                <dd className="font-semibold">
                  {new Date(job.closingDate).toLocaleDateString("en-IN")}
                </dd>
              </div>
            ) : null}
            {job.publishedAt ? (
              <div className="flex justify-between gap-4 border-b border-mist py-2">
                <dt className="text-mute">Posted</dt>
                <dd className="font-semibold">
                  {new Date(job.publishedAt).toLocaleDateString("en-IN")}
                </dd>
              </div>
            ) : null}
          </dl>
          <Button className="mt-6 w-full" asChild>
            <Link href={`/jobs/${job.id}/apply`}>Apply with resume</Link>
          </Button>
          <Button className="mt-3 w-full" variant="secondary" asChild>
            <Link href="/register">Create candidate account</Link>
          </Button>
        </aside>
      </div>
    </main>
  );
}
