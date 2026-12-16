"use client";

import Link from "next/link";
import { useState } from "react";
import { ShieldWarning, Handshake } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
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
    initialJob?.experienceMinYears != null
      ? String(initialJob.experienceMinYears)
      : "",
  );
  const [experienceMaxYears, setExperienceMaxYears] = useState(
    initialJob?.experienceMaxYears != null
      ? String(initialJob.experienceMaxYears)
      : "",
  );
  const [employmentType, setEmploymentType] = useState(
    initialJob?.employmentType ?? "FULL_TIME",
  );
  const [shift, setShift] = useState(initialJob?.shift ?? "");
  const [salaryMin, setSalaryMin] = useState(
    initialJob?.salaryMin != null ? String(initialJob.salaryMin) : "",
  );
  const [salaryMax, setSalaryMax] = useState(
    initialJob?.salaryMax != null ? String(initialJob.salaryMax) : "",
  );
  const [salaryDisclosed, setSalaryDisclosed] = useState(
    Boolean(initialJob?.salaryDisclosed),
  );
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

  const [genderRequirement, setGenderRequirement] = useState(
    initialJob?.genderRequirement ?? "",
  );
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
  const [clientCompanyName, setClientCompanyName] = useState(
    initialJob?.clientCompanyName ?? "",
  );
  const [clientNamePublic, setClientNamePublic] = useState(
    Boolean(initialJob?.clientNamePublic),
  );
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
      if (!industryId) missing.push("industry sector");
      if (!locationId) missing.push("industrial belt");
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
        setValidationError(`Complete the following before submitting: ${missing.join(", ")}.`);
        return;
      }
    }
    if (submitAfterSave && isAgency && !agencyMandateConfirmed) {
      setValidationError(
        "Agencies must confirm an active hiring mandate before submitting a job for moderation.",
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
      experienceMinYears:
        experienceMinYears !== "" ? Number(experienceMinYears) : null,
      experienceMaxYears:
        experienceMaxYears !== "" ? Number(experienceMaxYears) : null,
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
    <div className="space-y-6">
      {!isVerified && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-warn/35 bg-warn-soft/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldWarning
              size={20}
              weight="fill"
              className="mt-0.5 shrink-0 text-warn"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-text">
                Organization verification required to publish
              </p>
              <p className="text-xs text-text-secondary">
                You can save drafts right now. Complete verification to submit jobs for admin moderation.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="secondary">
            <Link href="/org/verification">Go to Verification</Link>
          </Button>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-xs font-medium text-danger"
        >
          {validationError}
        </div>
      )}

      {/* Section 1: Core Role */}
      <section className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Core Role Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Job title" htmlFor="job-title" required>
            <TextInput
              id="job-title"
              placeholder="e.g., Process Safety Engineer (DCS Plant)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Designation" htmlFor="job-designation">
            <TextInput
              id="job-designation"
              placeholder="e.g., Assistant Manager — Process"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            />
          </Field>
          <Field label="Industrial belt" htmlFor="job-location" required>
            <Select
              id="job-location"
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
            >
              <option value="">Select belt</option>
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
          <Field label="Industry sector" htmlFor="job-industry" required>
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
          hint="Minimum 20 characters. Include plant processes, safety standards, and reporting line."
          required
        >
          <TextArea
            id="job-description"
            rows={6}
            placeholder="Describe day-to-day plant operations, safety expectations, and key deliverables…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </Field>
      </section>

      {/* Section 2: Experience, Compensation & Schedule */}
      <section className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Experience, Compensation &amp; Schedule
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Min experience (yrs)" htmlFor="job-exp-min" required>
            <TextInput
              id="job-exp-min"
              type="number"
              min={0}
              max={60}
              value={experienceMinYears}
              onChange={(e) => setExperienceMinYears(e.target.value)}
            />
          </Field>
          <Field label="Max experience (yrs)" htmlFor="job-exp-max">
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
          <Field label="Shift pattern" htmlFor="job-shift">
            <TextInput
              id="job-shift"
              placeholder="e.g., Rotational / General"
              value={shift}
              onChange={(e) => setShift(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Salary min (INR / yr)" htmlFor="job-sal-min">
            <TextInput
              id="job-sal-min"
              type="number"
              min={0}
              step={50000}
              placeholder="e.g., 600000"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
            />
          </Field>
          <Field label="Salary max (INR / yr)" htmlFor="job-sal-max">
            <TextInput
              id="job-sal-max"
              type="number"
              min={0}
              step={50000}
              placeholder="e.g., 950000"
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

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text-secondary">
          <input
            type="checkbox"
            checked={salaryDisclosed}
            onChange={(e) => setSalaryDisclosed(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Display salary range publicly on job listing
        </label>
      </section>

      {/* Section 3: Skills & Qualifications */}
      <section className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Skills &amp; Qualifications
        </h2>
        <div>
          <p className="text-xs font-semibold text-text-secondary">
            Required skills ({skillIds.length} selected)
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
        <div className="border-t border-border pt-4">
          <p className="text-xs font-semibold text-text-secondary">
            Qualifications ({qualificationIds.length} selected)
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
      </section>

      {/* Section 4: Gender Preference & Private HR Contact */}
      <section className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Gender Preference &amp; HR Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Gender requirement" htmlFor="job-gender">
            <Select
              id="job-gender"
              value={genderRequirement}
              onChange={(e) => setGenderRequirement(e.target.value)}
            >
              <option value="">No preference</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </Select>
          </Field>
          <Field label="Gender requirement note" htmlFor="job-gender-note">
            <TextInput
              id="job-gender-note"
              placeholder="e.g., Night-shift plant floor role"
              value={genderRequirementNote}
              onChange={(e) => setGenderRequirementNote(e.target.value)}
            />
          </Field>
        </div>

        <div className="border-t border-border pt-4">
          <p className="text-xs text-muted-fg">
            HR contact details are <strong className="text-text">not shown publicly</strong>.
            Only your team and IndustryHires staff can see them. Provide a name and at least one
            of phone or email.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <Field label="HR contact name" htmlFor="job-hr-name" required>
              <TextInput
                id="job-hr-name"
                placeholder="e.g., Meera Shah"
                value={hrContactName}
                onChange={(e) => setHrContactName(e.target.value)}
              />
            </Field>
            <Field label="HR contact phone" htmlFor="job-hr-phone" hint="Phone or email required.">
              <TextInput
                id="job-hr-phone"
                type="tel"
                maxLength={20}
                placeholder="e.g., +91 98765 43210"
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
      </section>

      {/* Section 5: Agency Mandate & Client Disclosure (AGENCY orgs only) */}
      {isAgency && (
        <section className="space-y-4 rounded-xl border border-accent/35 bg-accent-soft/30 p-6">
          <div className="flex items-center gap-2">
            <Handshake size={18} weight="duotone" className="text-accent" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-text">
              Agency Client &amp; Mandate Verification
            </h2>
          </div>
          <p className="text-xs text-text-secondary">
            Required for agency postings. Admins verify mandate compliance before publishing.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client company name" htmlFor="agency-client">
              <TextInput
                id="agency-client"
                placeholder="e.g., Bharuch Fine Chemicals Pvt Ltd"
                value={clientCompanyName}
                onChange={(e) => setClientCompanyName(e.target.value)}
              />
            </Field>
            <Field label="Mandate reference / notes" htmlFor="agency-notes">
              <TextInput
                id="agency-notes"
                placeholder="e.g., Signed retainer agreement #2026-14"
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
                placeholder="e.g., Account manager handling this mandate"
                value={agencyContactPerson}
                onChange={(e) => setAgencyContactPerson(e.target.value)}
              />
            </Field>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text-secondary">
              <input
                type="checkbox"
                checked={clientNamePublic}
                onChange={(e) => setClientNamePublic(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Show client company name publicly on the job listing (leave unchecked to keep confidential)
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 text-xs font-medium text-text">
              <input
                type="checkbox"
                checked={agencyMandateConfirmed}
                onChange={(e) => setAgencyMandateConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span>
                I confirm our agency holds an active, authorized hiring mandate from this client to recruit for this opening.
              </span>
            </label>
          </div>
        </section>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        <Button asChild variant="secondary">
          <Link href="/org/jobs">Cancel</Link>
        </Button>
        <Button
          type="button"
          variant="secondary"
          loading={submitting}
          onClick={() => buildPayload(false)}
        >
          {submitLabel}
        </Button>
        <Button
          type="button"
          size="lg"
          loading={submitting}
          disabled={!isVerified}
          onClick={() => buildPayload(true)}
        >
          Save &amp; submit for review
        </Button>
      </div>
    </div>
  );
}
