import type { PublicJob } from "@/lib/api/types";

export function jobExperienceLabel(job: PublicJob) {
  if (job.experienceMin != null && job.experienceMax != null) {
    return `${job.experienceMin}–${job.experienceMax} years`;
  }
  if (job.experienceMin != null) return `${job.experienceMin}+ years`;
  return "Experience open";
}

export function jobLocationLabel(job: PublicJob) {
  return job.location?.name ? `${job.location.name}, Gujarat` : "Gujarat";
}
