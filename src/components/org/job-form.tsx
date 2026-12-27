"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
import { Notice, Panel } from "@/components/ui/page";
import type { PublicJob, TaxonomyBundle } from "@/lib/api/types";
import type { MyOrganization } from "@/lib/api/organizations";

export type JobFormSubmission = {
  payload: Record<string, unknown>;
  submitAfterSave: boolean;
};

export function JobForm({
  org,
  taxonomies,
  initialJob,
  submitting,
  onSubmit,
  submitLabel = "Save draft",
}: {
  org: MyOrganization["organization"];
  taxonomies: TaxonomyBundle;
  initialJob?: PublicJob;
  submitting: boolean;
  onSubmit: (data: JobFormSubmission) => void;
  submitLabel?: string;
}) {
  const isAgency = org.type === "AGENCY";
  const isVerified = org.verificationStatus === "VERIFIED";
  // A paused job goes live again from its own page, so it has nothing to submit here.
  const canSubmit = initialJob?.status !== "PAUSED";

  const [title, setTitle] = useState(initialJob?.title ?? "");
  const [designation, setDesignation] = useState(initialJob?.designation ?? "");
  const [description, setDescription] = useState(initialJob?.description ?? "");
  const [locationId, setLocationId] = useState(
    initialJob?.locationId ?? initialJob?.location?.id ?? "",
  );
  const [industryId, setIndustryId] = useState(
    initialJob?.industryId ?? initialJob?.industry?.id ?? "",
  );
  const [departmentId, setDepartmentId] = useState(
    initialJob?.departmentId ?? initialJob?.department?.id ?? "",
  );
  const [openings, setOpenings] = useState(
    initialJob?.openings != null ? String(initialJob.openings) : "1",
  );
  const [experienceMinYears, setExperienceMinYears] = useState(
    initialJob?.experienceMinYears != null ? String(initialJob.experienceMinYears) : "",
  );
  const [experienceMaxYears, setExperienceMaxYears] = useState(
    initialJob?.experienceMaxYears != null ? String(initialJob.experienceMaxYears) : "",
  );
  const [employmentType, setEmploymentType] = useState(initialJob?.employmentType ?? "FULL_TIME");
  const [shift, setShift] = useState(initialJob?.shift ?? "");
  const [salaryMin, setSalaryMin] = useState(
    initialJob?.salaryMin != null ? String(initialJob.salaryMin) : "",
  );
  const [salaryMax, setSalaryMax] = useState(
    initialJob?.salaryMax != null ? String(initialJob.salaryMax) : "",
  );
  const [salaryDisclosed, setSalaryDisclosed] = useState(Boolean(initialJob?.salaryDisclosed));
  const [closingDate, setClosingDate] = useState(
    initialJob?.closingDate ? initialJob.closingDate.slice(0, 10) : "",
  );
  const [skillIds, setSkillIds] = useState<string[]>(
    (initialJob?.skills ?? [])
      .map((s) => s.skill?.id ?? s.skillId)
      .filter((x): x is string => Boolean(x)),
  );
  const [qualificationIds, setQualificationIds] = useState<string[]>(
    (initialJob?.qualifications ?? [])
      .map((q) => q.qualification?.id ?? q.qualificationId)
      .filter((x): x is string => Boolean(x)),
  );

  const [genderRequirement, setGenderRequirement] = useState(initialJob?.genderRequirement ?? "");
  const [genderRequirementNote, setGenderRequirementNote] = useState(
    initialJob?.genderRequirementNote ?? "",
  );

  // Private HR contact (never shown publicly)
  const [hrContactName, setHrContactName] = useState(initialJob?.hrContactName ?? "");
  const [hrContactPhone, setHrContactPhone] = useState(initialJob?.hrContactPhone ?? "");
  const [hrContactEmail, setHrContactEmail] = useState(initialJob?.hrContactEmail ?? "");

  // Agency-specific fields
  const [agencyContactPerson, setAgencyContactPerson] = useState(
    initialJob?.agencyContactPerson ?? "",
  );
  const [clientCompanyName, setClientCompanyName] = useState(initialJob?.clientCompanyName ?? "");
  const [clientNamePublic, setClientNamePublic] = useState(Boolean(initialJob?.clientNamePublic));
  const [agencyMandateConfirmed, setAgencyMandateConfirmed] = useState(
    Boolean(initialJob?.agencyMandateConfirmed),
  );
  const [agencyMandateNotes, setAgencyMandateNotes] = useState(
    initialJob?.agencyMandateNotes ?? "",
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  function buildPayload(submitAfterSave: boolean) {
    setValidationError(null);
    if (title.trim().length < 3) {
      setValidationError("Job title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 20) {
      setValidationError("Role description must be at least 20 characters.");
      return;
    }
    if (submitAfterSave) {
      const missing: string[] = [];
      if (!departmentId) missing.push("department");
      if (!industryId) missing.push("industry");
      if (!locationId) missing.push("estate");
      if (!openings || Number(openings) < 1) missing.push("number of openings");
      if (experienceMinYears === "") missing.push("minimum experience");
      if (skillIds.length === 0) missing.push("at least one skill");
      if (qualificationIds.length === 0) missing.push("at least one qualification");
      if (!employmentType) missing.push("employment type");
      if (!closingDate) missing.push("closing date");
      if (!hrContactName.trim()) missing.push("HR contact name");
      if (!hrContactPhone.trim() && !hrContactEmail.trim()) {
        missing.push("HR contact phone or email");
      }
      if (isAgency && !agencyContactPerson.trim()) missing.push("agency contact person");
      if (missing.length > 0) {
        setValidationError(`Please add these before you submit: ${missing.join(", ")}.`);
        return;
      }
    }
    if (submitAfterSave && isAgency && !agencyMandateConfirmed) {
      setValidationError(
        "Agencies must confirm an active hiring mandate before submitting a job for review.",
      );
      return;
    }
    const payload: Record<string, unknown> = {
      title: title.trim(),
      // On edit, "" clears a previously saved designation (undefined would leave it unchanged).
      designation: designation.trim() || (initialJob ? "" : undefined),
      description: description.trim(),
      locationId: locationId || null,
      industryId: industryId || null,
      departmentId: departmentId || null,
      openings: openings ? Math.max(1, Number(openings)) : 1,
      experienceMinYears: experienceMinYears !== "" ? Number(experienceMinYears) : null,
      experienceMaxYears: experienceMaxYears !== "" ? Number(experienceMaxYears) : null,
      employmentType,
      shift: shift.trim() || null,
      salaryMin: salaryMin !== "" ? Number(salaryMin) : null,
      salaryMax: salaryMax !== "" ? Number(salaryMax) : null,
      salaryDisclosed,
      closingDate: closingDate ? new Date(`${closingDate}T23:59:59Z`).toISOString() : null,
      skillIds,
      qualificationIds,
      genderRequirement: genderRequirement || null,
      genderRequirementNote: genderRequirementNote.trim() || null,
      hrContactName: hrContactName.trim() || null,
      hrContactPhone: hrContactPhone.trim() || null,
      hrContactEmail: hrContactEmail.trim() || null,
    };

    if (isAgency) {
      payload.agencyContactPerson = agencyContactPerson.trim() || null;
      payload.clientCompanyName = clientCompanyName.trim() || null;
      payload.clientNamePublic = clientNamePublic;
      payload.agencyMandateConfirmed = agencyMandateConfirmed;
      payload.agencyMandateNotes = agencyMandateNotes.trim() || null;
    }

    onSubmit({ payload, submitAfterSave });
  }

  return (
    <div className="space-y-3">
      {!isVerified && (
        <Notice
          tone="warn"
          title="Organization verification required to publish"
          action={
            <Button asChild variant="secondary">
              <Link href="/org/verification">Go to verification</Link>
            </Button>
          }
        >
          You can save a draft now. Once we have checked your organization, you can send the job for
          review.
        </Notice>
      )}
      <Panel title="The job">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title" htmlFor="job-title" required>
              <TextInput
                id="job-title"
                placeholder="For example, Process Safety Engineer (DCS Plant)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </Field>
            <Field label="Designation" htmlFor="job-designation">
              <TextInput
                id="job-designation"
                placeholder="For example, assistant manager"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            </Field>
            <Field label="Estate" htmlFor="job-location" required>
              <Select
                id="job-location"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
              >
                <option value="">Select estate</option>
                {taxonomies.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Department" htmlFor="job-department" required>
              <Select
                id="job-department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
              >
                <option value="">Select department</option>
                {taxonomies.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Industry" htmlFor="job-industry" required>
              <Select
                id="job-industry"
                value={industryId}
                onChange={(e) => setIndustryId(e.target.value)}
              >
                <option value="">Select industry</option>
                {taxonomies.industries.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Number of openings" htmlFor="job-openings" required>
              <TextInput
                id="job-openings"
                type="number"
                min={1}
                max={1000}
                value={openings}
                onChange={(e) => setOpenings(e.target.value)}
              />
            </Field>
          </div>

          <Field
            label="Role description & plant responsibilities"
            htmlFor="job-description"
            hint="At least 20 characters. Say what the person will do, the plant processes and who they report to."
            required
          >
            <TextArea
              id="job-description"
              rows={8}
              placeholder="What the person will do each day"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Field>
        </div>
      </Panel>
      <Panel title="Experience, pay and hours">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Least experience (years)" htmlFor="job-exp-min" required>
              <TextInput
                id="job-exp-min"
                type="number"
                min={0}
                max={60}
                value={experienceMinYears}
                onChange={(e) => setExperienceMinYears(e.target.value)}
              />
            </Field>
            <Field label="Most experience (years)" htmlFor="job-exp-max">
              <TextInput
                id="job-exp-max"
                type="number"
                min={0}
                max={60}
                value={experienceMaxYears}
                onChange={(e) => setExperienceMaxYears(e.target.value)}
              />
            </Field>
            <Field label="Employment type" htmlFor="job-type" required>
              <Select
                id="job-type"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="FULL_TIME">Full-time</option>
                <option value="PART_TIME">Part-time</option>
                <option value="CONTRACT">Contract</option>
                <option value="TEMPORARY">Temporary</option>
                <option value="INTERN">Intern</option>
              </Select>
            </Field>
            <Field label="Shift" htmlFor="job-shift">
              <TextInput
                id="job-shift"
                placeholder="For example, Rotational / General"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Pay from (₹ a year)" htmlFor="job-sal-min">
              <TextInput
                id="job-sal-min"
                type="number"
                min={0}
                step={50000}
                placeholder="For example, 600000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </Field>
            <Field label="Pay to (₹ a year)" htmlFor="job-sal-max">
              <TextInput
                id="job-sal-max"
                type="number"
                min={0}
                step={50000}
                placeholder="For example, 950000"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </Field>
            <Field label="Closing date" htmlFor="job-closing" required>
              <TextInput
                id="job-closing"
                type="date"
                value={closingDate}
                onChange={(e) => setClosingDate(e.target.value)}
              />
            </Field>
          </div>

          <Checkbox
            checked={salaryDisclosed}
            onChange={(e) => setSalaryDisclosed(e.target.checked)}
          >
            Show the pay on the job page. Job seekers look for it first.
          </Checkbox>
        </div>
      </Panel>
      <Panel title="Skills and qualifications">
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold">
              Skills{skillIds.length > 0 && ` (${skillIds.length} chosen)`}
            </p>
            <div className="mt-2.5">
              <MultiSelectChips
                items={taxonomies.skills}
                selectedIds={skillIds}
                onChange={setSkillIds}
                ariaLabel="Required job skills"
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">
              Qualifications{qualificationIds.length > 0 && ` (${qualificationIds.length} chosen)`}
            </p>
            <div className="mt-2.5">
              <MultiSelectChips
                items={taxonomies.qualifications}
                selectedIds={qualificationIds}
                onChange={setQualificationIds}
                ariaLabel="Job qualifications"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gender requirement" htmlFor="job-gender">
              <Select
                id="job-gender"
                value={genderRequirement}
                onChange={(e) => setGenderRequirement(e.target.value)}
              >
                <option value="">Anyone can apply</option>
                <option value="MALE">Men only</option>
                <option value="FEMALE">Women only</option>
              </Select>
            </Field>
            <Field label="Reason for the requirement" htmlFor="job-gender-note">
              <TextInput
                id="job-gender-note"
                placeholder="For example, Night-shift plant floor role"
                value={genderRequirementNote}
                onChange={(e) => setGenderRequirementNote(e.target.value)}
              />
            </Field>
          </div>
        </div>
      </Panel>
      <Panel
        title="Contact person"
        description="Only your team and Vacenco can see this. Add a phone number or an email."
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="HR contact name" htmlFor="job-hr-name" required>
              <TextInput
                id="job-hr-name"
                placeholder="For example, Meera Shah"
                value={hrContactName}
                onChange={(e) => setHrContactName(e.target.value)}
              />
            </Field>
            <Field label="HR contact phone" htmlFor="job-hr-phone" hint="Phone or email required.">
              <TextInput
                id="job-hr-phone"
                type="tel"
                maxLength={20}
                placeholder="For example, +91 98765 43210"
                value={hrContactPhone}
                onChange={(e) => setHrContactPhone(e.target.value)}
              />
            </Field>
            <Field label="HR contact email" htmlFor="job-hr-email">
              <TextInput
                id="job-hr-email"
                type="email"
                placeholder="hr@company.com"
                value={hrContactEmail}
                onChange={(e) => setHrContactEmail(e.target.value)}
              />
            </Field>
          </div>
        </div>
      </Panel>
      {isAgency && (
        <Panel
          title="Agency client &amp; mandate"
          description="We check that the client has asked you to hire before we publish the job."
        >
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Client company name" htmlFor="agency-client">
                <TextInput
                  id="agency-client"
                  placeholder="For example, Northline Fine Chemicals Ltd"
                  value={clientCompanyName}
                  onChange={(e) => setClientCompanyName(e.target.value)}
                />
              </Field>
              <Field label="Proof of the mandate" htmlFor="agency-notes">
                <TextInput
                  id="agency-notes"
                  placeholder="For example, Signed retainer agreement #2026-14"
                  value={agencyMandateNotes}
                  onChange={(e) => setAgencyMandateNotes(e.target.value)}
                />
              </Field>
              <Field
                label="Agency contact person"
                htmlFor="agency-contact"
                hint="Not shown publicly."
                required
              >
                <TextInput
                  id="agency-contact"
                  placeholder="For example, Account manager handling this mandate"
                  value={agencyContactPerson}
                  onChange={(e) => setAgencyContactPerson(e.target.value)}
                />
              </Field>
            </div>

            <Checkbox
              checked={clientNamePublic}
              onChange={(e) => setClientNamePublic(e.target.checked)}
            >
              Show the client&rsquo;s name on the job page. Leave this empty to keep it private.
            </Checkbox>
            <Checkbox
              checked={agencyMandateConfirmed}
              onChange={(e) => setAgencyMandateConfirmed(e.target.checked)}
            >
              I confirm our agency holds an active mandate from this client to hire for this job.
            </Checkbox>
          </div>
        </Panel>
      )}

      {validationError && (
        <Notice tone="danger">
          <p role="alert" className="font-semibold">
            {validationError}
          </p>
        </Notice>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-3">
        {canSubmit && (
          <Button
            type="button"
            size="lg"
            loading={submitting}
            disabled={!isVerified}
            onClick={() => buildPayload(true)}
          >
            Save &amp; submit for review
          </Button>
        )}
        <Button
          type="button"
          size="lg"
          variant={canSubmit ? "secondary" : "primary"}
          loading={submitting}
          onClick={() => buildPayload(false)}
        >
          {submitLabel}
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link href="/org/jobs">Cancel</Link>
        </Button>
      </div>
    </div>
  );
}
