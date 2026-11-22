import { Suspense } from "react";
import { FeaturedJobs } from "@/components/landing/featured-jobs";
import { LandingHero } from "@/components/landing/hero";
import { SiteHeader } from "@/components/site-header";
import { parseFeaturedState } from "@/lib/mock/featured-jobs";

type HomeProps = {
  searchParams: Promise<{ featured?: string | string[] }>;
};

export default function Home({ searchParams }: HomeProps) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <LandingHero />
        <div id="featured-openings">
          <Suspense fallback={<FeaturedJobsFallback />}>
            <FeaturedJobsFromParams searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <footer className="mt-auto border-t-2 border-ink bg-paper-elevated">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-display text-lg font-bold tracking-tight">IndustryHires</p>
          <p className="text-sm text-mute">
            Gujarat industrial hiring with admin-gated candidate release.
          </p>
        </div>
      </footer>
    </>
  );
}

async function FeaturedJobsFromParams({
  searchParams,
}: {
  searchParams: Promise<{ featured?: string | string[] }>;
}) {
  const params = await searchParams;
  const featuredState = parseFeaturedState(params.featured);
  return <FeaturedJobs initialState={featuredState} />;
}

function FeaturedJobsFallback() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="border-b-2 border-ink pb-6">
        <div className="h-3 w-32 animate-pulse rounded-[4px] bg-mist" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded-[4px] bg-mist" />
      </div>
      <ul className="mt-8 grid gap-4 md:grid-cols-2" aria-hidden>
        {Array.from({ length: 4 }).map((_, i) => (
          <li
            key={i}
            className="h-[168px] rounded-[4px] border-2 border-mist bg-paper-elevated p-5"
          >
            <div className="h-3 w-28 animate-pulse rounded-[4px] bg-mist" />
            <div className="mt-4 h-6 w-3/4 animate-pulse rounded-[4px] bg-mist" />
            <div className="mt-3 h-4 w-40 animate-pulse rounded-[4px] bg-mist" />
          </li>
        ))}
      </ul>
    </section>
  );
}
