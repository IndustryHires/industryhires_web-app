/** Plain words for the codes the API returns. Never show a raw code to a visitor. */

function fallback(value: string) {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function labeler(map: Record<string, string>) {
  return (value?: string | null) => (value ? (map[value] ?? fallback(value)) : null);
}

const departmentNames: Record<string, string> = {
  EHS: "EHS/Safety",
  Mechanical: "Mechanical/Maintenance",
};

/** The name we show for a department. Names not listed here are shown as saved. */
export function departmentLabel(name?: string | null) {
  return name ? (departmentNames[name] ?? name) : null;
}

export const interviewModeLabel = labeler({
  IN_PERSON: "In person",
  PHONE: "Phone call",
  VIDEO: "Video call",
});

export const outcomeLabel = labeler({
  SELECTED: "Selected",
  REJECTED: "Rejected",
  JOINED: "Joined",
  OFFER_DECLINED: "Offer declined",
});

export const memberRoleLabel = labeler({
  OWNER: "Owner",
  ADMIN: "Admin",
  RECRUITER: "Recruiter",
});

export const accountRoleLabel = labeler({
  CANDIDATE: "Candidate",
  COMPANY_MEMBER: "Company",
  AGENCY_MEMBER: "Agency",
  ADMIN: "Admin",
});

export const orgTypeLabel = labeler({ COMPANY: "Company", AGENCY: "Agency" });

export const shiftLabel = labeler({ GENERAL: "General shift", ROTATIONAL: "Rotational shift" });

export const genderLabel = labeler({
  ANY: "Anyone can apply",
  MALE: "Men only",
  FEMALE: "Women only",
});

export const whatsappLabel = labeler({
  NOT_NEEDED: "Not needed",
  MESSAGE_SENT: "Message sent",
  AWAITING_REPLY: "Waiting for a reply",
  REPLIED: "Replied",
  NO_RESPONSE: "No response",
});

export const screeningOutcomeLabel = labeler({
  UNDER_SCREENING: "Under screening",
  SHORTLISTED: "Shortlisted",
  ON_HOLD: "On hold",
  NOT_SHORTLISTED: "Not shortlisted",
});

export function yearsLabel(value?: string | number | null) {
  if (value === null || value === undefined || value === "") return null;
  const years = Number(value);
  return `${years} ${years === 1 ? "year" : "years"}`;
}

export function noticeLabel(days?: number | null) {
  if (days === null || days === undefined) return null;
  return days === 0 ? "Can join now" : `${days} ${days === 1 ? "day" : "days"}`;
}

export function yesNo(value?: boolean | null) {
  return value === null || value === undefined ? null : value ? "Yes" : "No";
}

export function rupees(amount?: number | null) {
  return amount === null || amount === undefined
    ? null
    : `₹${Number(amount).toLocaleString("en-IN")}`;
}

/** "₹6,00,000 to ₹8,00,000 a year", with either end missing. */
export function payRange(min?: number | null, max?: number | null) {
  if (min != null && max != null) return `${rupees(min)} to ${rupees(max)}\u00a0a\u00a0year`;
  if (min != null) return `From ${rupees(min)}\u00a0a\u00a0year`;
  if (max != null) return `Up to ${rupees(max)}\u00a0a\u00a0year`;
  return null;
}

export const auditActionLabel = labeler({
  ACCOUNT_DELETION_REQUESTED: "Asked to delete an account",
  ACCOUNT_DELETION_APPROVED: "Approved an account deletion",
  ACCOUNT_DELETION_REJECTED: "Refused an account deletion",
  ACCOUNT_DELETION_COMPLETED: "Deleted an account",
  APPLICATION_RELEASED: "Sent a candidate to an employer",
  APPLICATION_SCREENED: "Screened an application",
  CANDIDATE_PROFILE_VERIFIED: "Verified a candidate",
  CANDIDATE_PROFILE_UNVERIFIED: "Removed a candidate's verification",
  CANDIDATE_DEACTIVATED: "Turned off a candidate's account",
  CANDIDATE_REACTIVATED: "Turned on a candidate's account",
  CONSENT_WITHDRAWN: "Withdrew consent",
  JOB_MODERATED: "Reviewed a job",
  JOB_STATUS_CHANGED: "Changed a job's status",
  ORG_VERIFICATION_DOC_VIEWED: "Opened a verification document",
  ORG_VERIFICATION_UPDATED: "Answered a verification request",
  RESUME_DOWNLOAD_URL_ISSUED: "Opened a resume",
  RESUME_FORCE_APPROVED: "Approved a resume by hand",
  SHORTLIST_REPORT_EXPORTED: "Downloaded a shortlist report",
});

export const entityTypeLabel = labeler({
  AccountDeletionRequest: "Deletion request",
  Application: "Application",
  CandidateProfile: "Candidate",
  Job: "Job",
  Organization: "Organization",
  Resume: "Resume",
});
