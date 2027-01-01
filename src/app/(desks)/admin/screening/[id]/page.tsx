"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  HistoryTimeline,
  InterviewList,
  OutcomeFacts,
  ResumeFile,
} from "@/components/applications/parts";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Checkbox, Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { Facts, Notice, PageHeader, Panel, Tags } from "@/components/ui/page";
import { StatusBadge, statusLabel } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  addScreeningNote,
  getAdminApplication,
  listAdminApplications,
  releaseApplication,
  updateScreening,
} from "@/lib/api/admin";
import type { ApplicationDto, ScreeningDto } from "@/lib/api/applications";
import { errorText } from "@/lib/api/client";
import { formatDateTime } from "@/lib/jobs-format";
import { departmentLabel, noticeLabel, payRange, rupees, yearsLabel } from "@/lib/labels";
import { employmentStatusLabel, jobSearchStatusLabel } from "@/lib/profile-options";

const DECISIONS = ["UNDER_SCREENING", "SHORTLISTED", "ON_HOLD", "NOT_SHORTLISTED"] as const;
type Decision = (typeof DECISIONS)[number];
type WhatsApp = NonNullable<ScreeningDto["whatsappFollowUpStatus"]>;

const PAST_SCREENING = ["INTERVIEW", "SELECTED", "REJECTED", "CLOSED"];

/** ISO time to the local value a datetime-local input needs. */
function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const asNumber = (text: string) => (text === "" ? null : Number(text));
const asText = (value?: number | null) => (value == null ? "" : String(value));

export default function AdminScreeningPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ["admin", "application", id],
    queryFn: ({ signal }) => getAdminApplication(id, signal),
    enabled: Boolean(id),
  });

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        title="Could not open this application"
        message="It may have been removed, or your connection dropped."
        onRetry={() => query.refetch()}
      />
    );
  }
  return <Workbench key={query.data.id} app={query.data} />;
}

function Workbench({ app }: { app: ApplicationDto }) {
  const person = app.candidate;
  const employer = app.job?.organization?.name ?? "the employer";
  const sent = app.releases?.[0];
  const { email, phone } = person?.user ?? {};

  // Lets staff work through new applications without going back to the list.
  const waiting = useQuery({
    queryKey: ["admin", "applications", "next"],
    queryFn: ({ signal }) => listAdminApplications("page=1&limit=2&status=APPLIED", signal),
  });
  const next = waiting.data?.data.find((a) => a.id !== app.id);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink href="/admin/screening">All applications</BackLink>
        {next && (
          <Link href={`/admin/screening/${next.id}`} className="link">
            Next new application
          </Link>
        )}
      </div>

      <PageHeader
        title={person?.fullName ?? "Candidate"}
        description={
          <>
            {person?.designation && <p>{person.designation}</p>}
            <p>
              Applied for {app.job?.title} at {employer}
              {app.createdAt && <span data-visual-mask> on {formatDateTime(app.createdAt)}</span>}
            </p>
          </>
        }
        badge={
          <>
            <StatusBadge status={app.status} />
            <span className="text-sm text-text-secondary">
              {sent ? `Sent to ${employer}` : `${employer} cannot see this yet`}
            </span>
          </>
        }
        actions={
          <>
            {phone && (
              <Button asChild size="lg">
                <a href={`tel:${phone}`}>Call {phone}</a>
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

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-3">
          <ScreeningForm app={app} employer={employer} />
          <ReleasePanel app={app} employer={employer} />
          {Boolean(app.interviews?.length) && (
            <Panel title="Interviews">
              <InterviewList interviews={app.interviews} empty="" />
            </Panel>
          )}
          {app.outcome && (
            <Panel title="Hiring result">
              <OutcomeFacts outcome={app.outcome} />
            </Panel>
          )}
          <Panel title="What has happened">
            <HistoryTimeline history={app.history} />
          </Panel>
        </div>

        <div className="grid min-w-0 gap-3">
          <ProfilePanel app={app} />
          <Panel title="Resume they applied with">
            <ResumeFile application={app} />
          </Panel>
          <NotesPanel app={app} />
        </div>
      </div>
    </div>
  );
}

function ProfilePanel({ app }: { app: ApplicationDto }) {
  const p = app.candidate;
  const before = app.profileSnapshot ?? {};

  /** Shows today's value, and what it was when they applied if it has changed since. */
  function fact(label: string, now: ReactNode, then?: ReactNode) {
    const changed = then != null && then !== "" && String(then) !== String(now ?? "");
    return {
      label,
      value: changed ? (
        <>
          {now ?? "Not given"}
          <span className="block text-sm font-normal text-text-secondary">
            When they applied: {then}
          </span>
        </>
      ) : (
        now
      ),
    };
  }
  const text = (key: string) => before[key] as string | null | undefined;
  const num = (key: string) => before[key] as number | null | undefined;

  return (
    <Panel
      title="Their profile"
      actions={
        p?.id && (
          <Link href={`/admin/candidates/${p.id}`} className="link">
            Full record
          </Link>
        )
      }
    >
      <Facts
        items={[
          { ...fact("Email", p?.user?.email, text("email")), wide: true },
          fact("Phone", p?.user?.phone, text("phone")),
          fact(
            "Total experience",
            yearsLabel(p?.totalExperienceYears),
            yearsLabel(num("totalExperienceYears")),
          ),
          fact(
            "Plant experience",
            yearsLabel(p?.industrialExperienceYears),
            yearsLabel(num("industrialExperienceYears")),
          ),
          fact("Department", departmentLabel(p?.department?.name), departmentLabel(text("departmentName"))),
          fact("Current or last company", p?.currentCompany, text("currentCompany")),
          fact("Qualification", p?.qualification?.name, text("qualificationName")),
          fact("Specialization", p?.specialization, text("specialization")),
          fact("City", p?.currentCity, text("currentCity")),
          fact(
            "Notice period",
            noticeLabel(p?.noticePeriodDays),
            noticeLabel(num("noticePeriodDays")),
          ),
          fact("Current pay", rupees(p?.currentSalary), rupees(num("currentSalary"))),
          fact(
            "Pay they want",
            payRange(p?.expectedSalaryMin, p?.expectedSalaryMax),
            payRange(num("expectedSalaryMin"), num("expectedSalaryMax")),
          ),
          {
            label: "Working now",
            value: p?.currentEmploymentStatus && employmentStatusLabel(p.currentEmploymentStatus),
          },
          {
            label: "Looking for a job",
            value: p?.jobSearchStatus && jobSearchStatusLabel(p.jobSearchStatus),
          },
        ]}
      />
      <h3 className="mb-2 mt-7 text-sm text-muted-fg">Skills</h3>
      <Tags items={(p?.skills ?? []).flatMap((s) => (s.skill ? [s.skill.name] : []))} />
    </Panel>
  );
}

function ScreeningForm({ app, employer }: { app: ApplicationDto; employer: string }) {
  const queryClient = useQueryClient();
  const sc = app.screening;
  const late = PAST_SCREENING.includes(app.status);

  const [decision, setDecision] = useState<Decision>(
    DECISIONS.find((d) => d === sc?.outcome) ?? "UNDER_SCREENING",
  );
  const [callAttempted, setCallAttempted] = useState(Boolean(sc?.callAttempted));
  const [contacted, setContacted] = useState(Boolean(sc?.candidateContacted));
  const [experienceOk, setExperienceOk] = useState(Boolean(sc?.relevantExperience));
  const [interestOk, setInterestOk] = useState(Boolean(sc?.interestConfirmed));
  const [interested, setInterested] = useState<"YES" | "NO" | "UNKNOWN">(
    sc?.interestedInJob ?? "UNKNOWN",
  );
  const [jobNow, setJobNow] = useState(sc?.currentJobStatus ?? "");
  const [payNow, setPayNow] = useState(asText(sc?.currentSalary));
  const [payWanted, setPayWanted] = useState(asText(sc?.salaryExpectation));
  const [notice, setNotice] = useState(asText(sc?.noticePeriodDays));
  const [whatsapp, setWhatsapp] = useState<WhatsApp | "">(sc?.whatsappFollowUpStatus ?? "");
  const [lastContact, setLastContact] = useState(toLocalInput(sc?.lastContactAt));
  const [summary, setSummary] = useState(sc?.summary ?? "");
  const [confirmBack, setConfirmBack] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      updateScreening(app.id, {
        outcome: decision,
        relevantExperience: experienceOk,
        interestConfirmed: interestOk,
        salaryExpectation: asNumber(payWanted),
        noticePeriodDays: asNumber(notice),
        currentSalary: asNumber(payNow),
        interestedInJob: interested,
        callAttempted,
        candidateContacted: contacted,
        currentJobStatus: jobNow.trim() || null,
        whatsappFollowUpStatus: whatsapp || null,
        lastContactAt: lastContact ? new Date(lastContact).toISOString() : null,
        summary: summary.trim() || null,
      }),
    onSuccess: () => {
      setConfirmBack(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "application", app.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("Screening evaluation saved.");
    },
    onError: (err) => toast.error(errorText(err, "Could not save the screening.")),
  });

  return (
    <Panel
      title="Screening"
      description="Only our team sees this, apart from the part marked below."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (late) setConfirmBack(true);
          else save.mutate();
        }}
        className="space-y-7"
      >
        <fieldset className="space-y-4">
          <legend className="mb-3 text-lg font-bold">The call</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Checkbox checked={callAttempted} onChange={(e) => setCallAttempted(e.target.checked)}>
              We tried to call
            </Checkbox>
            <Checkbox checked={contacted} onChange={(e) => setContacted(e.target.checked)}>
              We spoke to them
            </Checkbox>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Last contact" htmlFor="screen-last-contact">
              <TextInput
                id="screen-last-contact"
                type="datetime-local"
                value={lastContact}
                onChange={(e) => setLastContact(e.target.value)}
              />
            </Field>
            <Field label="WhatsApp" htmlFor="screen-whatsapp">
              <Select
                id="screen-whatsapp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value as WhatsApp | "")}
              >
                <option value="">Not set</option>
                <option value="NOT_NEEDED">Not needed</option>
                <option value="MESSAGE_SENT">Message sent</option>
                <option value="AWAITING_REPLY">Waiting for a reply</option>
                <option value="REPLIED">Replied</option>
                <option value="NO_RESPONSE">No response</option>
              </Select>
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-3 text-lg font-bold">What they told us</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Do they want this job?" htmlFor="screen-interest">
              <Select
                id="screen-interest"
                value={interested}
                onChange={(e) => setInterested(e.target.value as "YES" | "NO" | "UNKNOWN")}
              >
                <option value="UNKNOWN">Not asked yet</option>
                <option value="YES">Yes</option>
                <option value="NO">No</option>
              </Select>
            </Field>
            <Field label="Their job now" htmlFor="screen-job-status">
              <TextInput
                id="screen-job-status"
                maxLength={120}
                placeholder="For example, working, leaving in March"
                value={jobNow}
                onChange={(e) => setJobNow(e.target.value)}
              />
            </Field>
            <Field label="Current salary (₹ a year)" htmlFor="screen-cur-sal">
              <TextInput
                id="screen-cur-sal"
                type="number"
                min={0}
                value={payNow}
                onChange={(e) => setPayNow(e.target.value)}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="well space-y-5 p-5">
          <legend className="sr-only">Shared with the employer</legend>
          <div>
            <p className="text-lg font-bold">{employer} will see this part</p>
            <p className="text-sm text-text-secondary">After you send the candidate.</p>
          </div>
          <div className="grid gap-3">
            <Checkbox checked={experienceOk} onChange={(e) => setExperienceOk(e.target.checked)}>
              Relevant chemical / plant experience verified
            </Checkbox>
            <Checkbox checked={interestOk} onChange={(e) => setInterestOk(e.target.checked)}>
              Candidate availability &amp; interest confirmed
            </Checkbox>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Salary expected (₹ a year)" htmlFor="screen-sal">
              <TextInput
                id="screen-sal"
                type="number"
                min={0}
                value={payWanted}
                onChange={(e) => setPayWanted(e.target.value)}
              />
            </Field>
            <Field label="Notice period (days)" htmlFor="screen-notice">
              <TextInput
                id="screen-notice"
                type="number"
                min={0}
                value={notice}
                onChange={(e) => setNotice(e.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Screening summary"
            htmlFor="screen-summary"
            hint="What they have done, and why they fit this job."
          >
            <TextArea
              id="screen-summary"
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </Field>
        </fieldset>

        <div className="space-y-4">
          <Field
            label="Screening decision"
            htmlFor="screen-outcome"
            hint="We tell the candidate when this changes."
            required
          >
            <Select
              id="screen-outcome"
              value={decision}
              onChange={(e) => setDecision(e.target.value as Decision)}
            >
              {DECISIONS.map((d) => (
                <option key={d} value={d}>
                  {statusLabel(d)}
                </option>
              ))}
            </Select>
          </Field>
          {late && (
            <Notice tone="warn">
              This application is already at &ldquo;{statusLabel(app.status)}&rdquo;. Saving moves
              it back to &ldquo;{statusLabel(decision)}&rdquo;.
            </Notice>
          )}
          <Button type="submit" size="lg" loading={save.isPending}>
            Save screening evaluation
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmBack}
        onOpenChange={setConfirmBack}
        destructive
        title="Move this application back?"
        description={`It is at "${statusLabel(app.status)}" now. It will go back to "${statusLabel(decision)}", and the candidate will be told.`}
        confirmLabel="Move it back"
        loading={save.isPending}
        onConfirm={() => save.mutate()}
      />
    </Panel>
  );
}

function ReleasePanel({ app, employer }: { app: ApplicationDto; employer: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const sent = app.releases?.[0];
  const ready = ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(app.status);
  const summary = app.screening?.summary;

  const release = useMutation({
    mutationFn: () => releaseApplication(app.id),
    onSuccess: () => {
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "application", app.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
      toast.success("Application released to hiring organization.");
    },
    onError: (err) => toast.error(errorText(err, "Could not send the candidate.")),
  });

  if (sent) {
    return (
      <Notice tone="trust" title={`Sent to ${employer}`}>
        <span data-visual-mask>{formatDateTime(sent.releasedAt)}</span>
      </Notice>
    );
  }

  return (
    <>
      <Notice
        tone={ready ? "yellow" : "neutral"}
        title={ready ? "Ready to send" : "Not ready to send"}
        action={
          <Button type="button" size="lg" disabled={!ready} onClick={() => setOpen(true)}>
            Release to {employer}
          </Button>
        }
      >
        {ready
          ? "The employer gets the profile, the resume, the phone number and your summary."
          : "Save the screening decision as Shortlisted first."}
      </Notice>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        preventOutsideClose
        title={`Send to ${employer}?`}
        description="They will see the full profile, contact details, resume and the summary below. You cannot take this back. Your internal notes stay private."
        confirmLabel="Confirm release"
        loading={release.isPending}
        onConfirm={() => release.mutate()}
      >
        {summary ? (
          <p className="well p-5 whitespace-pre-line">{summary}</p>
        ) : (
          <Notice tone="warn">
            There is no saved summary. The employer will see only the profile and resume.
          </Notice>
        )}
      </ConfirmDialog>
    </>
  );
}

function NotesPanel({ app }: { app: ApplicationDto }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");

  const add = useMutation({
    mutationFn: () => addScreeningNote(app.id, body.trim()),
    onSuccess: () => {
      setBody("");
      queryClient.invalidateQueries({ queryKey: ["admin", "application", app.id] });
      toast.success("Note added.");
    },
    onError: (err) => toast.error(errorText(err, "Could not add the note.")),
  });

  return (
    <Panel title="Private notes" description="Employers and candidates never see these.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) add.mutate();
        }}
        className="space-y-3"
      >
        <Field label="Add internal note" htmlFor="screening-note-input">
          <TextArea
            id="screening-note-input"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        <Button type="submit" variant="secondary" loading={add.isPending} disabled={!body.trim()}>
          Add note
        </Button>
      </form>
      {Boolean(app.notes?.length) && (
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {app.notes!.map((n) => (
            <li key={n.id} className="py-4 last:pb-0">
              <p className="whitespace-pre-line">{n.body}</p>
              <p className="mt-1 text-sm text-muted-fg">
                {n.author?.email ?? "Staff"},{" "}
                <span data-visual-mask>{formatDateTime(n.createdAt)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
