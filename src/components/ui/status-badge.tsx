const tones = {
  ink: "border-ink text-ink",
  trust: "border-trust text-trust",
  signal: "border-signal text-signal",
  warn: "border-warn text-warn",
  danger: "border-danger text-danger",
  mute: "border-mist text-mute",
} as const;

export function StatusBadge({
  children,
  tone = "ink",
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function jobStatusTone(status: string): keyof typeof tones {
  switch (status) {
    case "PUBLISHED":
      return "trust";
    case "PENDING_REVIEW":
      return "warn";
    case "DRAFT":
    case "PAUSED":
      return "mute";
    case "REJECTED":
    case "CLOSED":
    case "EXPIRED":
      return "danger";
    default:
      return "ink";
  }
}

export function applicationStatusTone(status: string): keyof typeof tones {
  switch (status) {
    case "RELEASED":
    case "HIRED":
    case "SELECTED":
    case "SHORTLISTED":
    case "JOINED":
      return "trust";
    case "UNDER_SCREENING":
    case "INTERVIEW":
    case "ON_HOLD":
      return "signal";
    case "SUBMITTED":
    case "APPLIED":
      return "mute";
    case "REJECTED_BY_ADMIN":
    case "REJECTED_BY_ORG":
    case "REJECTED":
    case "NOT_SHORTLISTED":
    case "CLOSED":
    case "OFFER_DECLINED":
      return "danger";
    default:
      return "ink";
  }
}

export function verificationTone(status: string): keyof typeof tones {
  switch (status) {
    case "VERIFIED":
      return "trust";
    case "PENDING":
      return "warn";
    case "REJECTED":
      return "danger";
    default:
      return "mute";
  }
}
