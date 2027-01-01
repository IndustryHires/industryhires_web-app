"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  HistoryTimeline,
  InterviewList,
  ResumeFile,
  StageBar,
} from "@/components/applications/parts";
import { InterviewDialog } from "@/components/org/interview-dialog";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { Facts, PageHeader, Panel, Tags } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getOrgApplication,
  setHiringOutcome,
  type ApplicationDto,
  type InterviewDto,
} from "@/lib/api/applications";
import { errorText } from "@/lib/api/client";
import { formatShortDate } from "@/lib/jobs-format";
import { departmentLabel, noticeLabel, payRange, rupees, yearsLabel, yesNo } from "@/lib/labels";
import { employmentStatusLabel, jobSearchStatusLabel } from "@/lib/profile-options";

/** The stages from which the API lets an employer record a result. */
const ACTIVE_STAGES = ["SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED", "ON_HOLD", "CLOSED"];

export default function OrgApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  // `true` plans a new interview; an interview changes that one.
  const [interviewForm, setInterviewForm] = useState<InterviewDto | true | null>(null);

  const query = useQuery({
    queryKey: ["org", "application", id],
    queryFn: ({ signal }) => getOrgApplication(id, signal),
    enabled: Boolean(id),
  });

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        title="Could not open this candidate"
        message="They may not have been shared with you, or your connection dropped."
        onRetry={() => query.refetch()}
      />
    );
  }

  const app = query.data;
  const person = app.candidate;
  const screening = app.screening;
  const name = person?.fullName ?? "Candidate";
  const canAct = ACTIVE_STAGES.includes(app.status);
  const wantedPay = payRange(person?.expectedSalaryMin, person?.expectedSalaryMax);
  const sentOn = app.releases?.[0]?.releasedAt;
  const { email, phone } = person?.user ?? {};

  return (
    <div className="space-y-3">
      <BackLink href="/org/applications">All candidates</BackLink>
      <PageHeader
        title={name}
        description={
          <>
            <p>
              {[person?.designation, person?.currentCompany && `at ${person.currentCompany}`]
                .filter(Boolean)
                .join(" ")}
            </p>
            <p>
              Applied for {app.job?.title}
              {app.job?.location?.name && `, ${app.job.location.name}`}
            </p>
          </>
        }
        badge={<StatusBadge status={app.outcome?.status ?? app.status} />}
        actions={
          <>
            {canAct && (
              <Button
                type="button"
                size="lg"
                variant="yellow"
                onClick={() => setInterviewForm(true)}
              >
                Schedule interview
              </Button>
            )}
            {phone && (
              <Button asChild size="lg" variant="secondary">
                <a href={`tel:${phone}`}>Call</a>
              </Button>
            )}
            {email && (
              <Button asChild size="lg" variant="secondary">
                <a href={`mailto:${email}`}>Email</a>
              </Button>
            )}
          </>
        }
      />

      <div className="pb-3">
        <StageBar status={app.status} labels />
      </div>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-3">
          {screening && (
            <section className="on-dark rounded-xl bg-(--graphite) p-5 text-white sm:p-7">
              <h2 className="text-xl font-bold">What we found when we screened them</h2>
              {screening.summary && (
                <p className="mt-3 max-w-[68ch] text-lg whitespace-pre-line">{screening.summary}</p>
              )}
              <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
                {[
                  ["Right experience", yesNo(screening.relevantExperience)],
                  ["Wants this job", yesNo(screening.interestConfirmed)],
                  ["Expected pay", rupees(screening.salaryExpectation)],
                  ["Notice period", noticeLabel(screening.noticePeriodDays)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-[#c9cdd2]">{label}</dt>
                    <dd className="text-lg font-bold tabular-nums">{value ?? "Not checked"}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <Panel title="Experience and education">
            <Facts
              columns={3}
              items={[
                { label: "Total experience", value: yearsLabel(person?.totalExperienceYears) },
                { label: "Plant experience", value: yearsLabel(person?.industrialExperienceYears) },
                { label: "Department", value: departmentLabel(person?.department?.name) },
                { label: "Qualification", value: person?.qualification?.name },
                { label: "Specialization", value: person?.specialization },
                { label: "Current or last company", value: person?.currentCompany },
                { label: "City", value: person?.currentCity },
                {
                  label: "Working now",
                  value:
                    person?.currentEmploymentStatus &&
                    employmentStatusLabel(person.currentEmploymentStatus),
                },
                {
                  label: "Looking for a job",
                  value: person?.jobSearchStatus && jobSearchStatusLabel(person.jobSearchStatus),
                },
                { label: "Notice period", value: noticeLabel(person?.noticePeriodDays) },
                {
                  label: "Current pay",
                  value: person?.currentSalary != null && `${rupees(person.currentSalary)} a year`,
                },
                { label: "Pay they want", value: wantedPay },
              ]}
            />
            <h3 className="mb-2 mt-7 text-sm text-muted-fg">Skills</h3>
            <Tags items={(person?.skills ?? []).flatMap((s) => (s.skill ? [s.skill.name] : []))} />
          </Panel>

          <Panel title="Interviews">
            <InterviewList
              interviews={app.interviews}
              empty="No interview planned yet."
              actions={(iv) => (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-4 bg-white"
                  onClick={() => setInterviewForm(iv)}
                >
                  Change or add feedback
                </Button>
              )}
            />
          </Panel>

          <Panel title="What has happened">
            <HistoryTimeline history={app.history} />
          </Panel>
        </div>

        <div className="grid min-w-0 gap-3">
          <Panel title="Contact and resume">
            <Facts
              columns={1}
              items={[
                {
                  label: "Phone",
                  value: phone && (
                    <a href={`tel:${phone}`} className="link">
                      {phone}
                    </a>
                  ),
                },
                {
                  label: "Email",
                  value: email && (
                    <a href={`mailto:${email}`} className="link break-all">
                      {email}
                    </a>
                  ),
                },
                { label: "Applied", value: app.createdAt && formatShortDate(app.createdAt) },
                sentOn ? { label: "Sent to you", value: formatShortDate(sentOn) } : null,
              ]}
            />
            <div className="well mt-6 p-5">
              <ResumeFile application={app} />
            </div>
          </Panel>

          {canAct ? (
            <OutcomeForm key={app.outcome?.id ?? "new"} app={app} />
          ) : (
            <Panel title="Hiring result">
              <p className="text-text-secondary">
                You can record a result once this candidate is shortlisted.
              </p>
            </Panel>
          )}
        </div>
      </div>

      {interviewForm && (
        <InterviewDialog
          applicationId={app.id}
          candidateName={name}
          interview={interviewForm === true ? undefined : interviewForm}
          onClose={() => setInterviewForm(null)}
        />
      )}
    </div>
  );
}

type OutcomeStatus = "SELECTED" | "REJECTED" | "JOINED" | "OFFER_DECLINED";

function OutcomeForm({ app }: { app: ApplicationDto }) {
  const queryClient = useQueryClient();
  const saved = app.outcome;
  const [status, setStatus] = useState<OutcomeStatus>(
    (saved?.status as OutcomeStatus) ?? "SELECTED",
  );
  const [offerDate, setOfferDate] = useState(saved?.offerDate?.slice(0, 10) ?? "");
  const [joiningDate, setJoiningDate] = useState(saved?.joiningDate?.slice(0, 10) ?? "");
  const [notes, setNotes] = useState(saved?.notes ?? "");

  const save = useMutation({
    mutationFn: () =>
      setHiringOutcome(app.id, {
        status,
        offerDate: offerDate ? new Date(offerDate).toISOString() : null,
        joiningDate: joiningDate ? new Date(joiningDate).toISOString() : null,
        notes: notes.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "application", app.id] });
      queryClient.invalidateQueries({ queryKey: ["org", "applications"] });
      toast.success("Hiring outcome updated.");
    },
    onError: (err) => toast.error(errorText(err, "Could not save the result.")),
  });

  return (
    <Panel title="Hiring result" description="We tell the candidate when you save this.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        className="space-y-5"
      >
        <Field label="Outcome status" htmlFor="outcome-status" required>
          <Select
            id="outcome-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as OutcomeStatus)}
          >
            <option value="SELECTED">Selected, offer made</option>
            <option value="JOINED">Joined</option>
            <option value="REJECTED">Not selected</option>
            <option value="OFFER_DECLINED">Candidate said no</option>
          </Select>
        </Field>
        {status !== "REJECTED" && (
          <Field label="Offer date" htmlFor="outcome-offer">
            <TextInput
              id="outcome-offer"
              type="date"
              value={offerDate}
              onChange={(e) => setOfferDate(e.target.value)}
            />
          </Field>
        )}
        {(status === "SELECTED" || status === "JOINED") && (
          <Field label="Joining date" htmlFor="outcome-joining">
            <TextInput
              id="outcome-joining"
              type="date"
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
            />
          </Field>
        )}
        <Field label="Outcome notes" htmlFor="outcome-notes" hint="The candidate can read this.">
          <TextArea
            id="outcome-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
        <Button type="submit" loading={save.isPending} className="w-full">
          Save hiring outcome
        </Button>
      </form>
    </Panel>
  );
}
