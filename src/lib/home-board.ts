import { listPublicJobs } from "@/lib/api/jobs";
import { fetchTaxonomies } from "@/lib/api/taxonomy";
import { jobSalaryLabel } from "@/lib/jobs-format";

/** Most jobs the homepage board lists. The rest are on /jobs. */
const BOARD_LIMIT = 20;

export type BoardJob = {
  id: string;
  title: string;
  employer: string | null;
  estateId: string | null;
  estate: string | null;
  pay: string | null;
  shift: string | null;
  department: BoardDepartment | null;
};

export type BoardDepartment = { id: string; name: string };

export type BoardEstate = { id: string; name: string; count: number };

export type HomeBoard = {
  jobs: BoardJob[];
  total: number;
  estates: BoardEstate[];
  fetchedAt: number;
};

/** Live jobs with real counts per estate. Runs on the server and again in the browser to stay fresh. */
export async function fetchHomeBoard(signal?: AbortSignal): Promise<HomeBoard> {
  const [jobsRes, taxonomies] = await Promise.all([
    listPublicJobs({ page: 1, limit: BOARD_LIMIT }, signal),
    fetchTaxonomies(signal),
  ]);
  const total = jobsRes.meta?.total ?? jobsRes.data.length;
  const locations = taxonomies.locations ?? [];

  // One page holds every job: count here. Otherwise ask the API for each estate's total.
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
    jobs: jobsRes.data.map((job) => ({
      id: job.id,
      title: job.title,
      employer: job.organization?.name ?? null,
      estateId: job.location?.id ?? null,
      estate: job.location?.name ?? null,
      pay: jobSalaryLabel(job),
      shift: job.shift ?? null,
      department: job.department ? { id: job.department.id, name: job.department.name } : null,
    })),
    total,
    estates: locations.map((l, i) => ({ id: l.id, name: l.name, count: counts[i] })),
    fetchedAt: Date.now(),
  };
}

/** Departments that have jobs on the board, so a shortcut never leads to an empty page. */
export function boardDepartments(board: HomeBoard): BoardDepartment[] {
  const byId = new Map<string, BoardDepartment>();
  for (const { department } of board.jobs) if (department) byId.set(department.id, department);
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}
