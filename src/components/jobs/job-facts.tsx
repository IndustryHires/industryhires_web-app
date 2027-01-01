import { Facts, Panel, Tags } from "@/components/ui/page";
import type { PublicJob } from "@/lib/api/types";
import { employmentTypeLabel, formatShortDate, jobExperienceLabel } from "@/lib/jobs-format";
import { departmentLabel, genderLabel, payRange } from "@/lib/labels";

export function jobSkills(job: PublicJob) {
  return (job.skills ?? []).flatMap((s) => (s.skill ? [s.skill.name] : []));
}

export function jobQualifications(job: PublicJob) {
  return (job.qualifications ?? []).flatMap((q) => (q.qualification ? [q.qualification.name] : []));
}

export function genderText(job: PublicJob) {
  if (!job.genderRequirement) return null;
  const label = genderLabel(job.genderRequirement);
  return job.genderRequirementNote ? `${label}. ${job.genderRequirementNote}` : label;
}

/** Everything saved about a job, for its owner and our own team. Includes private details. */
export function JobRecord({ job }: { job: PublicJob }) {
  const pay = payRange(job.salaryMin, job.salaryMax);
  return (
    <>
      <Panel title="Job details">
        <Facts
          columns={3}
          items={[
            job.designation ? { label: "Position", value: job.designation } : null,
            { label: "Estate", value: job.location?.name },
            { label: "Department", value: departmentLabel(job.department?.name) },
            { label: "Industry", value: job.industry?.name },
            { label: "Experience", value: jobExperienceLabel(job) },
            { label: "Openings", value: job.openings },
            { label: "Type of job", value: employmentTypeLabel(job.employmentType) },
            { label: "Shift", value: job.shift },
            {
              label: "Pay",
              value: pay && `${pay}${job.salaryDisclosed ? "" : " (hidden from job seekers)"}`,
            },
            { label: "Closing date", value: job.closingDate && formatShortDate(job.closingDate) },
            job.publishedAt
              ? { label: "Went live", value: formatShortDate(job.publishedAt) }
              : null,
            { label: "Created", value: job.createdAt && formatShortDate(job.createdAt) },
            job.genderRequirement ? { label: "Who can apply", value: genderText(job) } : null,
          ]}
        />
        <h3 className="mb-2 mt-7 text-sm text-muted-fg">Skills</h3>
        <Tags items={jobSkills(job)} />
        <h3 className="mb-2 mt-5 text-sm text-muted-fg">Qualifications</h3>
        <Tags items={jobQualifications(job)} />
        <h3 className="mb-1 mt-7 text-sm text-muted-fg">Description</h3>
        <p className="max-w-[72ch] whitespace-pre-line">{job.description || "Not given"}</p>
      </Panel>

      <Panel
        title="Contact person"
        description="Job seekers never see this. Only the employer's team and Vacenco can."
      >
        <Facts
          columns={3}
          items={[
            { label: "Name", value: job.hrContactName },
            { label: "Phone", value: job.hrContactPhone },
            { label: "Email", value: job.hrContactEmail },
            job.agencyContactPerson
              ? { label: "Agency contact", value: job.agencyContactPerson }
              : null,
          ]}
        />
      </Panel>

      {(job.organization?.type === "AGENCY" ||
        job.agencyMandateConfirmed ||
        job.clientCompanyName) && (
        <Panel title="Agency client">
          <Facts
            columns={3}
            items={[
              { label: "Client company", value: job.clientCompanyName },
              {
                label: "Client name on the job page",
                value: job.clientNamePublic ? "Shown" : "Private",
              },
              { label: "Mandate confirmed", value: job.agencyMandateConfirmed ? "Yes" : "No" },
              { label: "Proof of the mandate", value: job.agencyMandateNotes, wide: true },
            ]}
          />
        </Panel>
      )}
    </>
  );
}
