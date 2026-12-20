import type { PublicJob } from "@/lib/api/types";

export function jobExperienceLabel(job: PublicJob) {
  const min = job.experienceMinYears;
  const max = job.experienceMaxYears;
  if (min != null && max != null) {
    return `${min}–${max} yrs`;
  }
  if (min != null) return `${min}+ yrs`;
  if (max != null) return `Up to ${max} yrs`;
  return "Experience open";
}

export function jobLocationLabel(job: PublicJob) {
  const loc = job.location;
  if (!loc?.name) return "Location not given";
  return [loc.name, loc.state, loc.country].filter(Boolean).join(", ");
}

export function formatInrAmount(amount: number) {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function jobSalaryLabel(job: PublicJob) {
  if (!job.salaryDisclosed) return null;
  if (job.salaryMin != null && job.salaryMax != null) {
    return `${formatInrAmount(job.salaryMin)} – ${formatInrAmount(job.salaryMax)} / yr`;
  }
  if (job.salaryMin != null) return `From ${formatInrAmount(job.salaryMin)} / yr`;
  if (job.salaryMax != null) return `Up to ${formatInrAmount(job.salaryMax)} / yr`;
  return null;
}

export function employmentTypeLabel(type?: string | null) {
  if (!type) return "Full-time";
  switch (type) {
    case "FULL_TIME":
      return "Full-time";
    case "PART_TIME":
      return "Part-time";
    case "CONTRACT":
      return "Contract";
    case "TEMPORARY":
      return "Temporary";
    case "INTERN":
      return "Intern";
    default:
      return type.replace(/_/g, " ");
  }
}

export function formatShortDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatBytes(bytes?: number | null) {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
