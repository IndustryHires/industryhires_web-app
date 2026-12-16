"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  boardDepartments,
  fetchHomeBoard,
  type BoardJob,
  type HomeBoard,
} from "@/lib/home-board";
import { cn } from "@/lib/cn";
import { gsap, useGSAP } from "@/lib/gsap";
import { ease } from "@/lib/motion";

/** Refresh in the browser when the cached page is older than this. */
const STALE_MS = 30_000;

const noSubscription = () => () => {};

/** Test hook: ?featured=empty or ?featured=error. Read in the browser so the jobs stay in the HTML. */
function useBoardMode() {
  return useSyncExternalStore(
    noSubscription,
    () => new URLSearchParams(window.location.search).get("featured"),
    () => null,
  );
}

function jobWord(count: number) {
  return count === 1 ? "job" : "jobs";
}

/**
 * Starts from the jobs in the page's HTML, then refreshes them.
 * Not useQuery: it reads the clock while rendering, which stops Next from prerendering the jobs.
 */
function useHomeBoard(initialBoard: HomeBoard | null) {
  const [board, setBoard] = useState(initialBoard);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    (signal?: AbortSignal) =>
      fetchHomeBoard(signal).then(
        (fresh) => {
          setBoard(fresh);
          setFailed(false);
        },
        () => {
          if (!signal?.aborted) setFailed(true);
        },
      ),
    [],
  );

  useEffect(() => {
    if (initialBoard && Date.now() - initialBoard.fetchedAt < STALE_MS) return;
    const request = new AbortController();
    void load(request.signal);
    return () => request.abort();
  }, [initialBoard, load]);

  return { board, failed, retry: () => void load() };
}

export function JobBoard({ initialBoard }: { initialBoard: HomeBoard | null }) {
  const mode = useBoardMode();
  const [estateId, setEstateId] = useState<string | null>(null);

  const { board, failed, retry } = useHomeBoard(initialBoard);

  if (mode === "error" || (!board && failed)) {
    return (
      <div className="job-board" role="alert">
        <h2 className="display section-title">Could not load featured openings</h2>
        <p className="board-note">The job list did not load. Please try again.</p>
        <button type="button" className="button button-ink" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (!board) return <JobBoardSkeleton />;

  if (mode === "empty" || board.jobs.length === 0) {
    return (
      <div className="job-board">
        <h2 className="display section-title">No published openings right now</h2>
        <p className="board-note">
          New jobs appear here after we have checked them. Create a profile now and you will be
          ready to apply.
        </p>
        <Link href="/register?role=candidate" className="button button-ink">
          Create a profile
        </Link>
      </div>
    );
  }

  return <LiveBoard board={board} estateId={estateId} onEstate={setEstateId} />;
}

function LiveBoard({
  board,
  estateId,
  onEstate,
}: {
  board: HomeBoard;
  estateId: string | null;
  onEstate: (id: string | null) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const estate = board.estates.find((e) => e.id === estateId) ?? null;
  const matches = (job: BoardJob) => !estate || job.estateId === estate.id;
  const rows = [...board.jobs.filter(matches), ...board.jobs.filter((job) => !matches(job))];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const list = root.current!.querySelector("[data-board-list]")!;
        // Already on screen, for example after a reload halfway down: leave it alone.
        if (list.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        // Rows flip down once, like a departures board.
        gsap.from(gsap.utils.toArray("[data-row-body]", list), {
          rotationX: -88,
          opacity: 0,
          transformPerspective: 900,
          transformOrigin: "50% 0%",
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: list, start: "top 82%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="job-board">
      <div className="board-top">
        <h2 className="display section-title">Open jobs</h2>
        <div className="estate-filter" role="group" aria-label="Show jobs by estate">
          <button type="button" aria-pressed={!estate} onClick={() => onEstate(null)}>
            All <span>{board.total}</span>
          </button>
          {board.estates.map((e) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={estate?.id === e.id}
              disabled={e.count === 0}
              onClick={() => onEstate(estate?.id === e.id ? null : e.id)}
            >
              {e.name} <span>{e.count}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {estate ? `${estate.count} ${jobWord(estate.count)} in ${estate.name}, listed first.` : ""}
      </p>

      <ul className="board-list" data-board-list>
        {rows.map((job) => (
          <motion.li
            key={job.id}
            layout="position"
            initial={false}
            transition={{ layout: { duration: 0.42, ease: ease.out } }}
            className={cn("board-row", !matches(job) && "is-off")}
          >
            <div data-row-body>
              <Link href={`/jobs/${job.id}`} className="board-link">
                <span className="board-role">{job.title}</span>
                <span className="board-employer">{job.employer}</span>
                <span className="board-estate">{job.estate}</span>
                <span className="board-pay">{job.pay ?? "Pay not shown"}</span>
                <span className="board-shift">{job.shift}</span>
              </Link>
            </div>
          </motion.li>
        ))}
      </ul>

      <div className="board-foot">
        <Link
          href={estate ? `/jobs?locationId=${encodeURIComponent(estate.id)}` : "/jobs"}
          className="button button-ink"
        >
          {estate ? `See all jobs in ${estate.name}` : "See all jobs"}
        </Link>
        <nav aria-label="Jobs by department">
          <ul className="departments">
            {boardDepartments(board).map((d) => (
              <li key={d.id}>
                <Link href={`/jobs?departmentId=${encodeURIComponent(d.id)}`}>{d.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function JobBoardSkeleton() {
  return (
    <div className="job-board" aria-busy="true">
      <h2 className="display section-title">Jobs open now</h2>
      <p className="board-note">Loading the latest jobs.</p>
      <div className="board-list" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="board-row board-row-empty" />
        ))}
      </div>
    </div>
  );
}
