import type { CurrentEmploymentStatus, JobSearchStatus } from "@/lib/api/types";

export const EMPLOYMENT_STATUS_OPTIONS: {
  value: CurrentEmploymentStatus;
  label: string;
}[] = [
  { value: "EMPLOYED", label: "Currently employed" },
  { value: "SERVING_NOTICE", label: "Serving notice period" },
  { value: "IMMEDIATELY_AVAILABLE", label: "Immediately available" },
];

export const JOB_SEARCH_STATUS_OPTIONS: {
  value: JobSearchStatus;
  label: string;
}[] = [
  { value: "ACTIVELY_LOOKING", label: "Actively looking" },
  { value: "OPEN_TO_OPPORTUNITIES", label: "Open to opportunities" },
  { value: "NOT_LOOKING", label: "Not looking" },
];

export function employmentStatusLabel(value?: string | null) {
  if (!value) return null;
  return (
    EMPLOYMENT_STATUS_OPTIONS.find((o) => o.value === value)?.label ??
    value.replace(/_/g, " ")
  );
}

export function jobSearchStatusLabel(value?: string | null) {
  if (!value) return null;
  return (
    JOB_SEARCH_STATUS_OPTIONS.find((o) => o.value === value)?.label ??
    value.replace(/_/g, " ")
  );
}

/** Maps legacy free-text values (e.g. "Employed", "Serving Notice") to the enum. */
export function normalizeEmploymentStatus(
  value?: string | null,
): CurrentEmploymentStatus | "" {
  if (!value) return "";
  const key = value.trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (EMPLOYMENT_STATUS_OPTIONS.some((o) => o.value === key)) {
    return key as CurrentEmploymentStatus;
  }
  if (key === "SERVING_NOTICE_PERIOD" || key === "ON_NOTICE") return "SERVING_NOTICE";
  if (key === "AVAILABLE" || key === "UNEMPLOYED") return "IMMEDIATELY_AVAILABLE";
  return "";
}

export const IMAGE_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_UPLOAD_MAX_BYTES = 2 * 1024 * 1024;
