"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Facts } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import type {
  ApplicationDto,
  ApplicationHistoryItem,
  HiringOutcomeDto,
  InterviewDto,
} from "@/lib/api/applications";
import { errorText } from "@/lib/api/client";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { formatBytes, formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel, outcomeLabel } from "@/lib/labels";
import { cn } from "@/lib/cn";

/** Applications still moving. The rest have a final answer. */
export const OPEN_STATUSES = ["APPLIED", "UNDER_SCREENING", "ON_HOLD", "SHORTLISTED", "INTERVIEW"];

/** The next interview that is still going ahead. `now` is the time the data was loaded. */
export function nextInterview(interviews: InterviewDto[] | undefined, now: number) {
  return (interviews ?? [])
    .filter((iv) => iv.status === "SCHEDULED" && new Date(iv.scheduledAt).getTime() >= now)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0];
}

const STAGES = ["Applied", "Screening", "Shortlisted", "Interview", "Selected"];
const STAGE_OF: Record<string, number> = {
  APPLIED: 0,
  UNDER_SCREENING: 1,
  ON_HOLD: 1,
  SHORTLISTED: 2,
  INTERVIEW: 3,
  SELECTED: 4,
};

/** How far an application has got. Applications that ended without a job show no bar. */
export function StageBar({ status, labels = false }: { status: string; labels?: boolean }) {
  const reached = STAGE_OF[status];
  if (reached === undefined) return null;
  return (
    <div
      role="img"
      aria-label={`Step ${reached + 1} of ${STAGES.length}: ${STAGES[reached]}`}
      className="grid grid-cols-5 gap-1.5"
    >
      {STAGES.map((stage, i) => (
        <div key={stage} className="min-w-0">
          <div className={cn("h-1.5 rounded-full", i <= reached ? "bg-(--ink)" : "bg-border")} />
          {labels && (
            <p
              className={cn(
                "mt-1.5 hidden truncate text-sm sm:block",
                i === reached ? "font-bold" : "text-muted-fg",
              )}
            >
              {stage}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/** Notes the API writes by itself. They add nothing for a reader. */
const SYSTEM_REASONS = ["Admin screening update", "Interview scheduled"];

function reasonText(reason?: string | null) {
  if (!reason || SYSTEM_REASONS.includes(reason)) return undefined;
  const outcome = /^Hiring outcome: ([A-Z_]+)$/.exec(reason)?.[1];
  return outcome ? `Result: ${outcomeLabel(outcome)}` : reason;
}

export function HistoryTimeline({ history }: { history?: ApplicationHistoryItem[] }) {
  if (!history?.length) return <p className="text-text-secondary">No changes recorded yet.</p>;
  return (
    <Timeline>
      {history.map((h, i) => (
        <TimelineItem
          key={h.id}
          active={i === history.length - 1}
          title={<StatusBadge status={h.toStatus} />}
          timestamp={formatDateTime(h.createdAt)}
          description={reasonText(h.reason)}
        />
      ))}
    </Timeline>
  );
}

function LocationText({ text }: { text: string }) {
  return /^https?:\/\/\S+$/.test(text) ? (
    <a href={text} target="_blank" rel="noopener noreferrer" className="link break-all">
      {text}
    </a>
  ) : (
    <>{text}</>
  );
}

export function InterviewList({
  interviews,
  empty,
  actions,
}: {
  interviews?: InterviewDto[];
  empty: string;
  actions?: (interview: InterviewDto) => ReactNode;
}) {
  if (!interviews?.length) return <p className="text-text-secondary">{empty}</p>;
  return (
    <ul className="space-y-3">
      {interviews.map((iv) => (
        <li key={iv.id} className="well p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-visual-mask className="text-lg font-bold tabular-nums">
              {formatDateTime(iv.scheduledAt)}
            </p>
            {iv.status && <StatusBadge status={iv.status} />}
          </div>
          <Facts
            className="mt-3"
            items={[
              { label: "How", value: interviewModeLabel(iv.mode) },
              {
                label: iv.mode === "IN_PERSON" ? "Place" : "Link or number",
                value: iv.location ? <LocationText text={iv.location} /> : null,
              },
              iv.notes ? { label: "Notes", value: iv.notes, wide: true } : null,
              iv.feedback ? { label: "Feedback", value: iv.feedback, wide: true } : null,
            ]}
          />
          {actions?.(iv)}
        </li>
      ))}
    </ul>
  );
}

export function OutcomeFacts({ outcome }: { outcome: HiringOutcomeDto }) {
  return (
    <div className="space-y-4">
      <StatusBadge status={outcome.status} />
      <Facts
        items={[
          outcome.offerDate
            ? { label: "Offer date", value: formatShortDate(outcome.offerDate) }
            : null,
          outcome.joiningDate
            ? { label: "Joining date", value: formatShortDate(outcome.joiningDate) }
            : null,
          outcome.notes ? { label: "Notes", value: outcome.notes, wide: true } : null,
        ]}
      />
    </div>
  );
}

export function ResumeFile({
  application,
  label = "Open resume",
}: {
  application: ApplicationDto;
  label?: string;
}) {
  const [opening, setOpening] = useState(false);
  const { resume } = application;
  if (!resume) return <p className="text-text-secondary">No resume is attached.</p>;
  const { resumeId } = resume;

  async function open() {
    if (!resumeId) return;
    setOpening(true);
    try {
      const { url } = await getResumeDownloadUrl(resumeId, application.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(errorText(err, "Could not open the resume."));
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-medium break-all">{resume.fileName ?? "Resume"}</p>
        <p className="text-sm text-muted-fg tabular-nums">{formatBytes(resume.sizeBytes)}</p>
      </div>
      {resumeId && (
        <Button type="button" size="sm" variant="secondary" loading={opening} onClick={open}>
          {label}
        </Button>
      )}
    </div>
  );
}
