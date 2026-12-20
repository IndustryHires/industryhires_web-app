import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "trust" | "warn" | "danger";

const toneStyles: Record<Tone, string> = {
  neutral: "bg-neutral-soft text-text",
  accent: "bg-(--ink) text-white",
  trust: "bg-trust-soft text-trust",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

const statusMap: Record<string, { label: string; tone: Tone }> = {
  // JobStatus
  DRAFT: { label: "Draft", tone: "neutral" },
  PENDING_REVIEW: { label: "Waiting for review", tone: "warn" },
  PUBLISHED: { label: "Live", tone: "trust" },
  PAUSED: { label: "Paused", tone: "neutral" },
  CLOSED: { label: "Closed", tone: "neutral" },
  EXPIRED: { label: "Expired", tone: "neutral" },

  // OrganizationVerificationStatus
  UNVERIFIED: { label: "Not verified", tone: "neutral" },
  PENDING: { label: "Waiting for review", tone: "warn" },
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
  COMPLETED: { label: "Done", tone: "trust" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  NO_SHOW: { label: "Did not attend", tone: "danger" },

  // HiringOutcomeStatus
  JOINED: { label: "Joined", tone: "trust" },
  OFFER_DECLINED: { label: "Offer declined", tone: "danger" },

  // Deletion requests
  APPROVED: { label: "Approved", tone: "trust" },

  // Shared REJECTED
  REJECTED: { label: "Rejected", tone: "danger" },

  // ResumeStatus
  PENDING_UPLOAD: { label: "Uploading", tone: "neutral" },
  QUARANTINED: { label: "Being checked", tone: "warn" },
  READY: { label: "Ready to use", tone: "trust" },

  // Membership / User
  ACTIVE: { label: "Active", tone: "trust" },
  INVITED: { label: "Invited", tone: "warn" },
  DISABLED: { label: "Disabled", tone: "danger" },
  PENDING_VERIFICATION: { label: "Email not verified", tone: "warn" },

  // OrganizationType / MemberRole
  COMPANY: { label: "Company", tone: "neutral" },
  AGENCY: { label: "Agency", tone: "neutral" },
  OWNER: { label: "Owner", tone: "neutral" },
  ADMIN: { label: "Admin", tone: "neutral" },
  RECRUITER: { label: "Recruiter", tone: "neutral" },
};

export function statusLabel(status: string) {
  const text = status.replace(/_/g, " ").toLowerCase();
  return statusMap[status]?.label ?? text.charAt(0).toUpperCase() + text.slice(1);
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  /** Words for this place, when the usual ones would be unclear. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      data-testid={`status-badge-${status.toLowerCase()}`}
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap",
        toneStyles[statusMap[status]?.tone ?? "neutral"],
        className,
      )}
    >
      {label ?? statusLabel(status)}
    </span>
  );
}
