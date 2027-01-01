import { listPublicJobs } from "@/lib/api/jobs";
import { fetchTaxonomies } from "@/lib/api/taxonomy";
import type { LocationItem, PublicJob } from "@/lib/api/types";
import { employmentTypeLabel, jobExperienceLabel, jobSalaryLabel } from "@/lib/jobs-format";

/** Most jobs the homepage board shows at once. The rest are on /jobs. */
const BOARD_LIMIT = 9;

export type BoardJob = {
  id: string;
  title: string;
  experience: string;
  type: string;
  location: string;
  pay: string | null;
};

export type BoardLocation = { id: string; name: string; count: number };

export type BoardFilters = { q: string; locationId: string };

export type BoardResults = { jobs: BoardJob[]; total: number };

export type HomeBoard = BoardResults & {
  /** Places with open jobs, the busiest first. */
  locations: BoardLocation[];
  fetchedAt: number;
};

/** "Panoli, Gujarat". Falls back to the country where there is no state. */
export function placeName(location: LocationItem) {
  return [location.name, location.state || location.country].filter(Boolean).join(", ");
}

export function toBoardJob(job: PublicJob): BoardJob {
  return {
    id: job.id,
    title: job.title,
    experience: jobExperienceLabel(job),
    type: employmentTypeLabel(job.employmentType),
    location: job.location ? placeName(job.location) : "Location not given",
    pay: jobSalaryLabel(job),
  };
}

/** Jobs matching the search on the board, from all open jobs and not only the ones shown. */
export async function searchBoardJobs(
  { q, locationId }: BoardFilters,
  signal?: AbortSignal,
): Promise<BoardResults> {
  const res = await listPublicJobs({ page: 1, limit: BOARD_LIMIT, q, locationId }, signal);
  return { jobs: res.data.map(toBoardJob), total: res.meta?.total ?? res.data.length };
}

/** Live jobs with real counts per location. Runs on the server and again in the browser to stay fresh. */
export async function fetchHomeBoard(signal?: AbortSignal): Promise<HomeBoard> {
  const [jobsRes, taxonomies] = await Promise.all([
    listPublicJobs({ page: 1, limit: BOARD_LIMIT }, signal),
    fetchTaxonomies(signal),
  ]);
  const total = jobsRes.meta?.total ?? jobsRes.data.length;
  const locations = taxonomies.locations ?? [];

  // One page holds every job: count here. Otherwise ask the API for each location's total.
  const counts =
    total <= jobsRes.data.length
      ? locations.map((l) => jobsRes.data.filter((j) => j.location?.id === l.id).length)
      : await Promise.all(
          locations.map((l) =>
            listPublicJobs({ page: 1, limit: 1, locationId: l.id }, signal).then(
              (r) => r.meta?.total ?? 0,
            ),
          ),
        );

  return {
    jobs: jobsRes.data.map(toBoardJob),
    total,
    locations: locations
      .map((l, i) => ({ id: l.id, name: placeName(l), count: counts[i] }))
      .filter((l) => l.count > 0)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    fetchedAt: Date.now(),
  };
}
