"use client";

import Link from "next/link";
import { ArrowRight, MapPin, WarningCircle, Briefcase } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { listPublicJobs } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";
import { jobExperienceLabel, jobLocationLabel } from "@/lib/jobs-format";
import { distance, duration, ease, staggerDelay } from "@/lib/motion";
import type { FeaturedState } from "@/lib/mock/featured-jobs";

type Status = "loading" | "ok" | "empty" | "error";

type FeaturedJobsProps = {
  initialState: FeaturedState;
};

export function FeaturedJobs({ initialState }: FeaturedJobsProps) {
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<Status>("loading");
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let showSkeletonTimer: ReturnType<typeof setTimeout> | null = null;
    let minSkeletonTimer: ReturnType<typeof setTimeout> | null = null;
    let skeletonVisible = false;
    let settled = false;

    setStatus("loading");
    setErrorMessage(null);
    const started = Date.now();

    showSkeletonTimer = setTimeout(() => {
      if (!settled) skeletonVisible = true;
    }, 180);

    (async () => {
      try {
        if (initialState === "error") {
          await delay(500, controller.signal);
          throw new Error("Could not load openings. Check your connection and try again.");
        }
        if (initialState === "empty") {
          await delay(500, controller.signal);
          if (controller.signal.aborted) return;
          settled = true;
          setJobs([]);
          setStatus("empty");
          return;
        }

        const res = await listPublicJobs({ page: 1, limit: 4 }, controller.signal);
        const elapsed = Date.now() - started;
        if (skeletonVisible) {
          const remaining = Math.max(0, 240 - (elapsed - 180));
          await new Promise<void>((resolve) => {
            minSkeletonTimer = setTimeout(resolve, remaining);
          });
        }
        if (controller.signal.aborted) return;
        settled = true;
        setJobs(res.data);
        setStatus(res.data.length === 0 ? "empty" : "ok");
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        settled = true;
        setJobs([]);
        setErrorMessage(
          err instanceof ApiError || err instanceof Error
            ? err.message
            : "Could not load openings. Try again.",
        );
        setStatus("error");
      }
    })();

    return () => {
      settled = true;
      controller.abort();
      if (showSkeletonTimer) clearTimeout(showSkeletonTimer);
      if (minSkeletonTimer) clearTimeout(minSkeletonTimer);
    };
  }, [initialState, reloadKey]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-4 border-b-2 border-ink pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mute">
            Live from the belts
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Featured openings
          </h2>
          <p className="mt-2 text-base text-mute">
            Fresh plant roles with screening already in the loop — not a scrapyard of expired ads.
          </p>
        </div>
        <Link
          href="/jobs"
          className="inline-flex min-h-12 items-center gap-2 self-start text-sm font-semibold text-ink underline-offset-4 hover:underline sm:self-auto"
        >
          View all roles
          <ArrowRight size={16} weight="bold" aria-hidden />
        </Link>
      </div>

      <div className="mt-8" aria-live="polite" aria-busy={status === "loading"}>
        <AnimatePresence mode="wait">
          {status === "loading" ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.micro }}
            >
              <FeaturedSkeleton />
            </motion.div>
          ) : null}

          {status === "error" ? (
            <motion.div
              key="error"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -distance.shift }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
            >
              <FeaturedError
                message={errorMessage}
                onRetry={() => setReloadKey((k) => k + 1)}
              />
            </motion.div>
          ) : null}

          {status === "empty" ? (
            <motion.div
              key="empty"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: distance.rise }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
            >
              <FeaturedEmpty />
            </motion.div>
          ) : null}

          {status === "ok" ? (
            <motion.ul
              key="ok"
              className="grid gap-4 md:grid-cols-2"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: { staggerChildren: reduceMotion ? 0 : 0.04 },
                },
              }}
            >
              {jobs.map((job, index) => (
                <motion.li
                  key={job.id}
                  variants={{
                    hidden: reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: distance.shift },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: reduceMotion
                        ? { duration: duration.micro }
                        : {
                            duration: duration.base,
                            ease: ease.out,
                            delay: staggerDelay(index),
                          },
                    },
                  }}
                >
                  <JobRow job={job} />
                </motion.li>
              ))}
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

function JobRow({ job }: { job: PublicJob }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block h-full rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm transition-[box-shadow,transform] duration-[var(--motion-fast)] ease-[var(--ease-out)] hover:shadow-hard focus-visible:outline-signal sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
            {job.industry?.name ?? "Industry"} · {job.department?.name ?? "Department"}
          </p>
          <h3 className="mt-2 font-display text-xl font-bold leading-snug tracking-tight text-ink">
            {job.title}
          </h3>
          <p className="mt-1 text-sm font-medium text-ink/80">
            {job.organization?.name ?? "Organisation"}
          </p>
        </div>
        <span className="shrink-0 rounded-[4px] border-2 border-trust px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-trust">
          Screened
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-mute">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={16} weight="bold" aria-hidden />
          {jobLocationLabel(job)}
        </span>
        <span>{jobExperienceLabel(job)}</span>
      </div>
    </Link>
  );
}

function FeaturedSkeleton() {
  return (
    <ul className="grid gap-4 md:grid-cols-2" aria-hidden>
      {Array.from({ length: 4 }).map((_, i) => (
        <li
          key={i}
          className="h-[168px] rounded-[4px] border-2 border-mist bg-paper-elevated p-5"
        >
          <div className="h-3 w-28 animate-pulse rounded-[4px] bg-mist" />
          <div className="mt-4 h-6 max-w-[260px] w-3/4 animate-pulse rounded-[4px] bg-mist" />
          <div className="mt-3 h-4 w-40 animate-pulse rounded-[4px] bg-mist" />
          <div className="mt-8 h-4 w-48 animate-pulse rounded-[4px] bg-mist" />
        </li>
      ))}
    </ul>
  );
}

function FeaturedEmpty() {
  return (
    <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-8 shadow-hard sm:p-10">
      <Briefcase size={28} weight="bold" className="text-ink" aria-hidden />
      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">
        No featured openings right now
      </h3>
      <p className="mt-2 max-w-md text-mute">
        No published jobs on the API yet — post a role as an employer, then publish it from admin.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/jobs">
          Browse all roles
          <ArrowRight size={18} weight="bold" aria-hidden />
        </Link>
      </Button>
    </div>
  );
}

function FeaturedError({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[4px] border-2 border-danger bg-paper-elevated p-8 shadow-hard sm:p-10"
    >
      <WarningCircle size={28} weight="bold" className="text-danger" aria-hidden />
      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">
        Couldn’t load openings
      </h3>
      <p className="mt-2 max-w-md text-mute">
        {message ?? "Something went wrong talking to the board."}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onRetry}>Try again</Button>
        <Button variant="secondary" asChild>
          <Link href="/jobs">Go to job board</Link>
        </Button>
      </div>
    </div>
  );
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = setTimeout(() => resolve(), ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}
