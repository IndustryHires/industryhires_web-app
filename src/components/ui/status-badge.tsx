import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "trust" | "warn" | "danger";

const toneStyles: Record<Tone, { pill: string; dot: string }> = {
  neutral: {
    pill: "border-border-strong/60 bg-neutral-soft text-text-secondary",
    dot: "bg-muted-fg",
  },
  accent: {
    pill: "border-accent-graphic/35 bg-accent-soft text-accent-soft-fg",
    dot: "bg-accent",
  },
  trust: {
    pill: "border-trust/25 bg-trust-soft text-trust",
    dot: "bg-trust",
  },
  warn: {
    pill: "border-warn/30 bg-warn-soft text-warn",
    dot: "bg-warn",
  },
  danger: {
    pill: "border-danger/30 bg-danger-soft text-danger",
    dot: "bg-danger",
  },
};

const statusMap: Record<string, { label: string; tone: Tone }> = {
  // JobStatus
  DRAFT: { label: "Draft", tone: "neutral" },
  PENDING_REVIEW: { label: "Pending review", tone: "warn" },
  PUBLISHED: { label: "Published", tone: "trust" },
  PAUSED: { label: "Paused", tone: "neutral" },
  CLOSED: { label: "Closed", tone: "neutral" },
  EXPIRED: { label: "Expired", tone: "neutral" },

  // OrganizationVerificationStatus
  UNVERIFIED: { label: "Unverified", tone: "neutral" },
  PENDING: { label: "Pending review", tone: "warn" },
  VERIFIED: { label: "Verified", tone: "trust" },

  // ApplicationStatus
  APPLIED: { label: "Applied", tone: "neutral" },
  UNDER_SCREENING: { label: "Under screening", tone: "warn" },
  SHORTLISTED: { label: "Shortlisted", tone: "trust" },
  ON_HOLD: { label: "On hold", tone: "warn" },
  NOT_SHORTLISTED: { label: "Not shortlisted", tone: "danger" },
  INTERVIEW: { label: "Interview", tone: "accent" },
  SELECTED: { label: "Selected", tone: "trust" },

  // InterviewStatus
  SCHEDULED: { label: "Scheduled", tone: "accent" },
  COMPLETED: { label: "Completed", tone: "trust" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  NO_SHOW: { label: "No show", tone: "danger" },

  // HiringOutcomeStatus
  JOINED: { label: "Joined", tone: "trust" },
  OFFER_DECLINED: { label: "Offer declined", tone: "danger" },

  // Shared REJECTED
  REJECTED: { label: "Rejected", tone: "danger" },

  // ResumeStatus
  PENDING_UPLOAD: { label: "Uploading", tone: "neutral" },
  QUARANTINED: { label: "Quarantined", tone: "warn" },
  READY: { label: "Ready", tone: "trust" },

  // Membership / User
  ACTIVE: { label: "Active", tone: "trust" },
  INVITED: { label: "Invited", tone: "accent" },
  DISABLED: { label: "Disabled", tone: "danger" },
  PENDING_VERIFICATION: { label: "Pending verification", tone: "warn" },

  // OrganizationType / MemberRole
  COMPANY: { label: "Company", tone: "neutral" },
  AGENCY: { label: "Agency", tone: "accent" },
  OWNER: { label: "Owner", tone: "accent" },
  ADMIN: { label: "Admin", tone: "trust" },
  RECRUITER: { label: "Recruiter", tone: "neutral" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const entry = statusMap[status] ?? {
    label: status.replace(/_/g, " "),
    tone: "neutral" as Tone,
  };
  const style = toneStyles[entry.tone];

  return (
    <span
      data-testid={`status-badge-${status.toLowerCase()}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        style.pill,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {entry.label}
    </span>
  );
}
