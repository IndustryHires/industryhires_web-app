"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  HistoryTimeline,
  InterviewList,
  OutcomeFacts,
  ResumeFile,
  StageBar,
} from "@/components/applications/parts";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Facts, PageHeader, Panel } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyApplication } from "@/lib/api/applications";
import { formatDateTime } from "@/lib/jobs-format";
import { departmentLabel, orgTypeLabel } from "@/lib/labels";

/** What each status means for the person who applied. */
const MEANING: Record<string, string> = {
  APPLIED: "We have your application. Our team will read it next.",
  UNDER_SCREENING: "Our team is checking your experience. We may call you.",
  ON_HOLD: "The employer is not deciding yet. We will tell you when that changes.",
  SHORTLISTED: "You are on the shortlist. The employer can contact you for an interview.",
  INTERVIEW: "The employer wants to meet you. The interview details are below.",
  SELECTED: "The employer has chosen you.",
  NOT_SHORTLISTED: "You were not shortlisted for this job.",
  REJECTED: "The employer chose someone else for this job.",
  CLOSED: "This job has closed, so your application has ended.",
};

export default function CandidateApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();

  const query = useQuery({
    queryKey: ["candidate", "application", id],
    queryFn: ({ signal }) => getMyApplication(id, signal),
    enabled: Boolean(id),
  });

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        title="Could not load this application"
        message="It may have been removed, or your connection dropped."
        onRetry={() => query.refetch()}
      />
    );
  }

  const app = query.data;
  const job = app.job;

  return (
    <div className="space-y-3">
      <BackLink href="/candidate/applications">All applications</BackLink>
      <PageHeader
        title={job?.title ?? "Application"}
        description={[job?.organization?.name, job?.location?.name].filter(Boolean).join(", ")}
        actions={
          job?.status === "PUBLISHED" && (
            <Button asChild variant="secondary">
              <Link href={`/jobs/${job.id}`}>See the job</Link>
            </Button>
          )
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={app.status} />
          <p className="font-medium">{MEANING[app.status]}</p>
        </div>
        <div className="mt-5 empty:hidden">
          <StageBar status={app.status} labels />
        </div>
      </Panel>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid gap-3">
          {app.outcome && (
            <Panel title="Result">
              <OutcomeFacts outcome={app.outcome} />
            </Panel>
          )}
          <Panel title="Interviews">
            <InterviewList interviews={app.interviews} empty="No interview has been set yet." />
          </Panel>
          <Panel title="Application timeline">
            <HistoryTimeline history={app.history} />
          </Panel>
        </div>

        <div className="grid gap-3">
          <Panel title="The job">
            <Facts
              columns={1}
              items={[
                { label: "Employer", value: job?.organization?.name },
                job?.organization?.type
                  ? { label: "Type of employer", value: orgTypeLabel(job.organization.type) }
                  : null,
                job?.designation ? { label: "Position", value: job.designation } : null,
                job?.department ? { label: "Department", value: departmentLabel(job.department.name) } : null,
                { label: "Estate", value: job?.location?.name },
                {
                  label: "You applied on",
                  value: <span data-visual-mask>{formatDateTime(app.createdAt)}</span>,
                },
              ]}
            />
          </Panel>
          <Panel
            title="The resume you sent"
            description="This copy stays the same, even if you change your resume later."
          >
            <ResumeFile application={app} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
