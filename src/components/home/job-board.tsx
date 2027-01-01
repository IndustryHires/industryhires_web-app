"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { LocationPicker } from "@/components/home/location-picker";
import { JobCard } from "@/components/jobs/job-card";
import {
  fetchHomeBoard,
  searchBoardJobs,
  type BoardResults,
  type HomeBoard,
} from "@/lib/home-board";
import { useDebounced } from "@/lib/use-debounced";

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

  return <LiveBoard board={board} />;
}

/** Results for the current search. Null while nothing is being searched, or until the first answer. */
function useBoardSearch(q: string, locationId: string) {
  const key = JSON.stringify([q, locationId]);
  const searching = q !== "" || locationId !== "";
  const [answer, setAnswer] = useState<{ key: string; results: BoardResults | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!searching) return;
    const request = new AbortController();
    searchBoardJobs({ q, locationId }, request.signal).then(
      (results) => setAnswer({ key, results }),
      () => {
        if (!request.signal.aborted) setAnswer({ key, results: null });
      },
    );
    return () => request.abort();
  }, [searching, key, q, locationId, attempt]);

  const current = answer?.key === key;
  return {
    results: searching ? (answer?.results ?? null) : null,
    pending: searching && !current,
    failed: searching && current && answer.results === null,
    retry: () => {
      setAnswer(null);
      setAttempt((n) => n + 1);
    },
  };
}

function LiveBoard({ board }: { board: HomeBoard }) {
  const [text, setText] = useState("");
  const [locationId, setLocationId] = useState("");
  const q = useDebounced(text.trim(), 260);
  const search = useBoardSearch(q, locationId);
  const { jobs, total } = search.results ?? board;
  const filtered = q !== "" || locationId !== "";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (locationId) query.set("locationId", locationId);
  const allJobsHref = filtered ? `/jobs?${query}` : "/jobs";

  function clear() {
    setText("");
    setLocationId("");
  }

  return (
    <div className="job-board">
      <div className="board-top">
        <h2 className="display section-title">Open Jobs</h2>
        <p className="board-total">
          {board.total} {board.total === 1 ? "Job" : "Jobs"}
        </p>
      </div>
      <p className="board-note">
        Find industrial job opportunities across India’s industrial locations.
      </p>

      {/* Without JavaScript this is a plain search that opens /jobs. */}
      <form
        action="/jobs"
        method="get"
        role="search"
        aria-label="Search open jobs"
        className="board-search"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="board-field">
          <MagnifyingGlass size={22} aria-hidden="true" />
          <input
            name="q"
            type="search"
            autoComplete="off"
            aria-label="Search by title or keyword"
            placeholder="Search by title or keyword"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <LocationPicker
          locations={board.locations}
          total={board.total}
          value={locationId}
          onChange={setLocationId}
        />
      </form>

      <p className="sr-only" aria-live="polite">
        {filtered && !search.pending && !search.failed ? `${total} ${jobWord(total)} found.` : ""}
      </p>

      {search.failed ? (
        <div className="board-message" role="alert">
          <p>The search did not load. Please try again.</p>
          <button type="button" className="button button-ink" onClick={search.retry}>
            Try again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="board-message">
          <p>No open jobs match your search.</p>
          <button type="button" className="button button-ink" onClick={clear}>
            Show all jobs
          </button>
        </div>
      ) : (
        <ul className="board-list" aria-busy={search.pending}>
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      <Link href={allJobsHref} className="button button-ink board-all">
        View All Jobs
      </Link>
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
          <div key={i} className="board-card board-card-empty" />
        ))}
      </div>
    </div>
  );
}
