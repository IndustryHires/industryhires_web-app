import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listPublicJobs } from "@/lib/api/jobs";
import { SITE_URL } from "@/lib/site";

const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/jobs", changeFrequency: "hourly", priority: 0.9 },
  { path: "/candidates", changeFrequency: "monthly", priority: 0.7 },
  { path: "/companies", changeFrequency: "monthly", priority: 0.7 },
  { path: "/agencies", changeFrequency: "monthly", priority: 0.7 },
  { path: "/employers", changeFrequency: "monthly", priority: 0.6 },
  { path: "/how-screening-works", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/guidelines/candidates", changeFrequency: "yearly", priority: 0.4 },
  { path: "/guidelines/employers", changeFrequency: "yearly", priority: 0.4 },
  { path: "/guidelines/agencies", changeFrequency: "yearly", priority: 0.4 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

const MAX_JOB_PAGES = 10; // 10 × 100 = 1,000 most recent published jobs

async function publishedJobEntries(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= MAX_JOB_PAGES; page++) {
      const res = await listPublicJobs({ page, limit: 100 });
      for (const job of res.data) {
        entries.push({
          url: `${SITE_URL}/jobs/${job.id}`,
          lastModified: job.updatedAt ?? job.publishedAt ?? undefined,
          changeFrequency: "daily",
          priority: 0.8,
        });
      }
      const total = res.meta?.total ?? 0;
      if (res.data.length === 0 || page * 100 >= total) break;
    }
  } catch {
    // API unreachable: still serve the static routes.
  }
  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // Job listings change continuously; render per request.

  const now = new Date();
  const pages: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  return [...pages, ...(await publishedJobEntries())];
}
