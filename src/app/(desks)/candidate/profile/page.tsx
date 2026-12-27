"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { ImageUpload } from "@/components/ui/image-upload";
import { PageHeader, Panel } from "@/components/ui/page";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  getMyCandidateProfile,
  requestAccountDeletion,
  updateMyCandidatePreferences,
  updateMyCandidateProfile,
  uploadProfilePhoto,
  withdrawConsent,
} from "@/lib/api/candidates";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { ApiError } from "@/lib/api/client";
import type { CurrentEmploymentStatus, JobSearchStatus, TaxonomyBundle } from "@/lib/api/types";
import {
  EMPLOYMENT_STATUS_OPTIONS,
  JOB_SEARCH_STATUS_OPTIONS,
  normalizeEmploymentStatus,
} from "@/lib/profile-options";

type CandidateProfileData = Awaited<ReturnType<typeof getMyCandidateProfile>>;

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]!.toUpperCase())
      .join("") || "?"
  );
}

export default function CandidateProfilePage() {
  const profileQuery = useQuery({
    queryKey: ["candidate", "profile"],
    queryFn: ({ signal }) => getMyCandidateProfile(signal),
  });
  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });

  if (profileQuery.isLoading) return <ListSkeleton rows={3} />;
  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ErrorPanel
        title="Could not load your profile"
        message="Check your connection and try again."
        onRetry={() => profileQuery.refetch()}
      />
    );
  }

  return (
    <CandidateProfileForm
      key={profileQuery.data.id}
      profile={profileQuery.data}
      tax={taxQuery.data}
    />
  );
}

function CandidateProfileForm({
  profile: p,
  tax,
}: {
  profile: CandidateProfileData;
  tax?: TaxonomyBundle;
}) {
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState(p.fullName ?? "");
  const [phone, setPhone] = useState(p.user?.phone ?? "");
  const [currentCity, setCurrentCity] = useState(p.currentCity ?? "");
  const [designation, setDesignation] = useState(p.designation ?? "");
  const [currentCompany, setCurrentCompany] = useState(p.currentCompany ?? "");
  const [currentEmploymentStatus, setCurrentEmploymentStatus] = useState<
    CurrentEmploymentStatus | ""
  >(normalizeEmploymentStatus(p.currentEmploymentStatus));
  const [totalExperienceYears, setTotalExperienceYears] = useState(
    p.totalExperienceYears != null ? String(p.totalExperienceYears) : "",
  );
  const [industrialExperienceYears, setIndustrialExperienceYears] = useState(
    p.industrialExperienceYears != null ? String(p.industrialExperienceYears) : "",
  );
  const [departmentId, setDepartmentId] = useState(p.departmentId ?? p.department?.id ?? "");
  const [qualificationId, setQualificationId] = useState(
    p.qualificationId ?? p.qualification?.id ?? "",
  );
  const [specialization, setSpecialization] = useState(p.specialization ?? "");
  const [skillIds, setSkillIds] = useState<string[]>(() =>
    (p.skills ?? []).map((s) => s.skill?.id ?? s.skillId).filter((x): x is string => Boolean(x)),
  );
  const [preferredLocationIds, setPreferredLocationIds] = useState<string[]>(
    p.preferredLocationIds ?? [],
  );
  const [jobSearchStatus, setJobSearchStatus] = useState<JobSearchStatus | "">(
    p.jobSearchStatus ?? "",
  );
  const [currentSalary, setCurrentSalary] = useState(
    p.currentSalary != null ? String(p.currentSalary) : "",
  );
  const [expectedSalaryMin, setExpectedSalaryMin] = useState(
    p.expectedSalaryMin != null ? String(p.expectedSalaryMin) : "",
  );
  const [expectedSalaryMax, setExpectedSalaryMax] = useState(
    p.expectedSalaryMax != null ? String(p.expectedSalaryMax) : "",
  );
  const [noticePeriodDays, setNoticePeriodDays] = useState(
    p.noticePeriodDays != null ? String(p.noticePeriodDays) : "",
  );

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (fullName.trim().length < 2) {
        throw new Error("Full name must be at least 2 characters.");
      }
      const totalExp = totalExperienceYears !== "" ? Number(totalExperienceYears) : null;
      const indExp = industrialExperienceYears !== "" ? Number(industrialExperienceYears) : null;
      const curSal = currentSalary !== "" ? Number(currentSalary) : null;
      const salMin = expectedSalaryMin !== "" ? Number(expectedSalaryMin) : null;
      const salMax = expectedSalaryMax !== "" ? Number(expectedSalaryMax) : null;
      const notice = noticePeriodDays !== "" ? Number(noticePeriodDays) : null;
      const trimmedPhone = phone.trim();

      if (trimmedPhone && (trimmedPhone.length < 8 || trimmedPhone.length > 20)) {
        throw new Error("Enter a valid mobile number (8 to 20 characters).");
      }
      for (const [label, value] of [
        ["Current salary", curSal],
        ["Minimum expected salary", salMin],
        ["Maximum expected salary", salMax],
      ] as const) {
        if (value != null && (!Number.isInteger(value) || value < 0)) {
          throw new Error(`${label} must be a whole number of 0 or more.`);
        }
      }
      if (notice != null && (!Number.isInteger(notice) || notice < 0 || notice > 365)) {
        throw new Error("Notice period must be a whole number between 0 and 365 days.");
      }
      if (salMin != null && salMax != null && salMin > salMax) {
        throw new Error("Minimum expected salary cannot exceed maximum.");
      }

      await updateMyCandidateProfile({
        fullName: fullName.trim(),
        // Blank is omitted (not cleared): mobile number is required at signup.
        phone: trimmedPhone || undefined,
        currentSalary: curSal,
        currentCity: currentCity.trim() || null,
        designation: designation.trim() || null,
        currentCompany: currentCompany.trim() || null,
        currentEmploymentStatus: currentEmploymentStatus || null,
        totalExperienceYears: totalExp,
        industrialExperienceYears: indExp,
        departmentId: departmentId || null,
        qualificationId: qualificationId || null,
        specialization: specialization.trim() || null,
        skillIds,
      });

      await updateMyCandidatePreferences({
        preferredLocationIds,
        jobSearchStatus: jobSearchStatus || null,
        expectedSalaryMin: salMin,
        expectedSalaryMax: salMax,
        noticePeriodDays: notice,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", "profile"] });
      toast.success("Profile and preferences saved.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error ? err.message : "Unable to save profile.",
      );
    },
  });

  return (
    <div className="space-y-3">
      <form
        id="profile-form"
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="space-y-3"
      >
        <PageHeader
          title={<>Profile &amp; preferences</>}
          description="Our team reads this when you apply. Employers see it only after you are shortlisted."
          badge={
            p.profileVerifiedAt ? (
              <StatusBadge status="VERIFIED" label="Checked by our team" />
            ) : undefined
          }
        />

        <Panel title="About you">
          <div className="mb-6">
            <ProfilePhoto
              initials={initialsOf(p.fullName)}
              hasPhoto={Boolean(p.profilePhotoKey)}
              currentUrl={p.profilePhotoUrl}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="prof-name" required>
              <TextInput
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </Field>
            <Field
              label="Email"
              htmlFor="prof-email"
              hint="Your login email can’t be changed here."
            >
              <TextInput
                id="prof-email"
                type="email"
                value={p.user?.email ?? ""}
                readOnly
                disabled
              />
            </Field>
            <Field
              label="Mobile number"
              htmlFor="prof-phone"
              hint="We call this number when we screen you."
            >
              <TextInput
                id="prof-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                minLength={8}
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Field>
            <Field label="Current city" htmlFor="prof-city">
              <TextInput
                id="prof-city"
                placeholder="For example, Rotterdam"
                value={currentCity}
                onChange={(e) => setCurrentCity(e.target.value)}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Your work">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Current designation" htmlFor="prof-designation">
              <TextInput
                id="prof-designation"
                placeholder="For example, Senior Process Engineer"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            </Field>
            <Field label="Current or last company" htmlFor="prof-company">
              <TextInput
                id="prof-company"
                placeholder="For example, Northline Specialty Chemicals Ltd"
                value={currentCompany}
                onChange={(e) => setCurrentCompany(e.target.value)}
              />
            </Field>
            <Field label="Employment status" htmlFor="prof-emp-status">
              <Select
                id="prof-emp-status"
                value={currentEmploymentStatus}
                onChange={(e) =>
                  setCurrentEmploymentStatus(e.target.value as CurrentEmploymentStatus | "")
                }
              >
                <option value="">Select status</option>
                {EMPLOYMENT_STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Department" htmlFor="prof-dept">
              <Select
                id="prof-dept"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
              >
                <option value="">Select department</option>
                {(tax?.departments ?? []).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Total experience (years)" htmlFor="prof-total-exp">
              <TextInput
                id="prof-total-exp"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={totalExperienceYears}
                onChange={(e) => setTotalExperienceYears(e.target.value)}
              />
            </Field>
            <Field label="Plant experience (years)" htmlFor="prof-ind-exp">
              <TextInput
                id="prof-ind-exp"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={industrialExperienceYears}
                onChange={(e) => setIndustrialExperienceYears(e.target.value)}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Education and skills">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Highest qualification" htmlFor="prof-qual">
              <Select
                id="prof-qual"
                value={qualificationId}
                onChange={(e) => setQualificationId(e.target.value)}
              >
                <option value="">Select qualification</option>
                {(tax?.qualifications ?? []).map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Specialization"
              htmlFor="prof-spec"
              hint="For example, chemical engineering or industrial safety"
            >
              <TextInput
                id="prof-spec"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
              />
            </Field>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold">
              Skills{skillIds.length > 0 && ` (${skillIds.length} chosen)`}
            </p>
            <div className="mt-2">
              <MultiSelectChips
                items={tax?.skills ?? []}
                selectedIds={skillIds}
                onChange={setSkillIds}
                ariaLabel="Industrial skills"
                emptyLabel={OPTIONS_MISSING}
              />
            </div>
          </div>
        </Panel>

        <Panel title="The job you want">
          <p className="text-sm font-semibold">Where you want to work</p>
          <div className="mb-6 mt-2">
            <MultiSelectChips
              items={tax?.locations ?? []}
              selectedIds={preferredLocationIds}
              onChange={setPreferredLocationIds}
              ariaLabel="Where you want to work"
              emptyLabel={OPTIONS_MISSING}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Are you looking for a job?" htmlFor="prof-search-status">
              <Select
                id="prof-search-status"
                value={jobSearchStatus}
                onChange={(e) => setJobSearchStatus(e.target.value as JobSearchStatus | "")}
              >
                <option value="">Select availability</option>
                {JOB_SEARCH_STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Notice period (days)" htmlFor="prof-notice">
              <TextInput
                id="prof-notice"
                type="number"
                min={0}
                max={365}
                step={1}
                placeholder="For example, 30"
                value={noticePeriodDays}
                onChange={(e) => setNoticePeriodDays(e.target.value)}
              />
            </Field>
            <Field label="Current salary (₹ a year)" htmlFor="prof-sal-current">
              <TextInput
                id="prof-sal-current"
                type="number"
                min={0}
                step={50000}
                placeholder="For example, 500000"
                value={currentSalary}
                onChange={(e) => setCurrentSalary(e.target.value)}
              />
            </Field>
            <Field label="Expected salary from (₹ a year)" htmlFor="prof-sal-min">
              <TextInput
                id="prof-sal-min"
                type="number"
                min={0}
                step={50000}
                placeholder="For example, 600000"
                value={expectedSalaryMin}
                onChange={(e) => setExpectedSalaryMin(e.target.value)}
              />
            </Field>
            <Field label="Expected salary to (₹ a year)" htmlFor="prof-sal-max">
              <TextInput
                id="prof-sal-max"
                type="number"
                min={0}
                step={50000}
                placeholder="For example, 900000"
                value={expectedSalaryMax}
                onChange={(e) => setExpectedSalaryMax(e.target.value)}
              />
            </Field>
          </div>
        </Panel>

        {/* Stays in reach on a long form. */}
        <div className="sticky bottom-0 z-10 -mx-4 bg-(--bg-canvas) px-4 py-3 sm:mx-0 sm:px-0">
          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto"
            loading={saveMutation.isPending}
          >
            Save changes
          </Button>
        </div>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        <ConsentWithdrawCard />
        <AccountDeletionCard />
      </div>
    </div>
  );
}

const OPTIONS_MISSING = "These choices did not load. Refresh the page to try again.";

function ProfilePhoto({
  initials,
  hasPhoto,
  currentUrl,
}: {
  initials: string;
  hasPhoto: boolean;
  currentUrl?: string | null;
}) {
  const queryClient = useQueryClient();
  return (
    <ImageUpload
      title="Profile photo"
      hint={
        hasPhoto
          ? "JPG, PNG or WebP, up to 2 MB. A new photo replaces the old one."
          : "JPG, PNG or WebP, up to 2 MB."
      }
      currentUrl={currentUrl}
      fallback={<span aria-hidden="true">{initials}</span>}
      upload={uploadProfilePhoto}
      onUploaded={() => queryClient.invalidateQueries({ queryKey: ["candidate", "profile"] })}
      successMessage="Profile photo updated."
    />
  );
}

function ConsentWithdrawCard() {
  const [open, setOpen] = useState(false);

  const withdrawMutation = useMutation({
    mutationFn: () => withdrawConsent(),
    onSuccess: ({ withdrawn }) => {
      setOpen(false);
      toast.success(
        withdrawn > 0 ? "Your consent has been withdrawn." : "There was no consent to withdraw.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Unable to withdraw consent.");
    },
  });

  return (
    <section aria-labelledby="consent-withdraw-heading" className="panel p-5 sm:p-7">
      <h2 id="consent-withdraw-heading" className="text-xl font-bold">
        Withdraw your consent
      </h2>
      <p className="mt-1 text-text-secondary">
        Take back the permission you gave when you applied. We ask you again each time you apply for
        a job.
      </p>
      <Button
        type="button"
        variant="secondary"
        size="md"
        className="mt-4"
        onClick={() => setOpen(true)}
      >
        Withdraw consent
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Withdraw consent?"
        description="This takes back the permission on every application you have sent. We keep a record of it."
        confirmLabel="Withdraw consent"
        destructive
        loading={withdrawMutation.isPending}
        onConfirm={() => withdrawMutation.mutate()}
      />
    </section>
  );
}

function AccountDeletionCard() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [requested, setRequested] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => requestAccountDeletion(reason.trim() || undefined),
    onSuccess: () => {
      setRequested(true);
      setOpen(false);
      setReason("");
      toast.success("Account deletion requested. Our team will review it.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Unable to submit deletion request.");
    },
  });

  return (
    <section aria-labelledby="account-deletion-heading" className="panel p-5 sm:p-7">
      <h2 id="account-deletion-heading" className="text-xl font-bold">
        Delete account
      </h2>
      <p className="mt-1 text-text-secondary">
        Ask us to delete your account and personal data. Our team reviews the request before
        anything is removed.
      </p>
      <Button
        type="button"
        variant="danger"
        size="md"
        className="mt-4"
        disabled={requested}
        onClick={() => setOpen(true)}
      >
        {requested ? "Deletion requested" : "Request account deletion"}
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Request account deletion?"
        description="Our team will review your request. You can keep using your account until then."
        confirmLabel="Submit request"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      >
        <Field label="Reason (optional)" htmlFor="deletion-reason">
          <TextArea
            id="deletion-reason"
            rows={3}
            maxLength={2000}
            placeholder="Tell us why you’re leaving…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </ConfirmDialog>
    </section>
  );
}
