"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { ImageUpload } from "@/components/ui/image-upload";
import { MultiSelectChips } from "@/components/ui/multi-select-chips";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import type {
  CurrentEmploymentStatus,
  JobSearchStatus,
  TaxonomyBundle,
} from "@/lib/api/types";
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
        message="Unable to load your candidate profile."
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
  const [departmentId, setDepartmentId] = useState(
    p.departmentId ?? p.department?.id ?? "",
  );
  const [qualificationId, setQualificationId] = useState(
    p.qualificationId ?? p.qualification?.id ?? "",
  );
  const [specialization, setSpecialization] = useState(p.specialization ?? "");
  const [skillIds, setSkillIds] = useState<string[]>(() =>
    (p.skills ?? [])
      .map((s) => s.skill?.id ?? s.skillId)
      .filter((x): x is string => Boolean(x)),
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
      const indExp =
        industrialExperienceYears !== "" ? Number(industrialExperienceYears) : null;
      const curSal = currentSalary !== "" ? Number(currentSalary) : null;
      const salMin = expectedSalaryMin !== "" ? Number(expectedSalaryMin) : null;
      const salMax = expectedSalaryMax !== "" ? Number(expectedSalaryMax) : null;
      const notice = noticePeriodDays !== "" ? Number(noticePeriodDays) : null;
      const trimmedPhone = phone.trim();

      if (trimmedPhone && (trimmedPhone.length < 8 || trimmedPhone.length > 20)) {
        throw new Error("Enter a valid mobile number (8–20 characters).");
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
        currentEmploymentStatus:
          currentEmploymentStatus || null,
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
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Unable to save profile.",
      );
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate();
      }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-text">
            Profile &amp; Preferences
          </h1>
          <p className="mt-1 text-sm text-muted-fg">
            Structured plant experience, industrial skills, and Gujarat belt preferences used during screening.
          </p>
        </div>
        <Button type="submit" loading={saveMutation.isPending} size="md">
          Save changes
        </Button>
      </div>

      <ProfilePhotoCard
        initials={initialsOf(p.fullName)}
        hasPhoto={Boolean(p.profilePhotoKey)}
        currentUrl={p.profilePhotoUrl}
      />

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">Basic &amp; Experience</TabsTrigger>
          <TabsTrigger value="skills">Department, Skills &amp; Education</TabsTrigger>
          <TabsTrigger value="preferences">Belts, Salary &amp; Notice</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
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
              <Field label="Mobile number" htmlFor="prof-phone" hint="Used for screening follow-ups.">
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
                  placeholder="e.g., Bharuch / Ankleshwar"
                  value={currentCity}
                  onChange={(e) => setCurrentCity(e.target.value)}
                />
              </Field>
              <Field label="Current designation" htmlFor="prof-designation">
                <TextInput
                  id="prof-designation"
                  placeholder="e.g., Senior Process Engineer"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                />
              </Field>
              <Field label="Current / most recent company" htmlFor="prof-company">
                <TextInput
                  id="prof-company"
                  placeholder="e.g., Gujarat Specialty Chemicals Ltd"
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
              <div className="grid grid-cols-2 gap-3">
                <Field label="Total exp (yrs)" htmlFor="prof-total-exp">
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
                <Field label="Plant / industrial exp" htmlFor="prof-ind-exp">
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
              <Field label="Current salary (INR / yr)" htmlFor="prof-sal-current">
                <TextInput
                  id="prof-sal-current"
                  type="number"
                  min={0}
                  step={50000}
                  placeholder="e.g., 500000"
                  value={currentSalary}
                  onChange={(e) => setCurrentSalary(e.target.value)}
                />
              </Field>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="skills">
          <div className="space-y-6 rounded-xl border border-border bg-surface p-6 shadow-card">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Primary department" htmlFor="prof-dept">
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
                hint="e.g., Chemical Engineering, Industrial Safety, Analytical Chemistry"
                className="sm:col-span-2"
              >
                <TextInput
                  id="prof-spec"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                />
              </Field>
            </div>

            <div className="border-t border-border pt-5">
              <p className="text-xs font-semibold text-text-secondary">
                Industrial skills ({skillIds.length} selected)
              </p>
              <p className="mt-0.5 text-xs text-muted-fg">
                Select skills relevant to your plant operations, safety, or QA/QC background.
              </p>
              <div className="mt-3">
                <MultiSelectChips
                  items={tax?.skills ?? []}
                  selectedIds={skillIds}
                  onChange={setSkillIds}
                  ariaLabel="Industrial skills"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <div className="space-y-6 rounded-xl border border-border bg-surface p-6 shadow-card">
            <div>
              <p className="text-xs font-semibold text-text-secondary">
                Preferred Gujarat industrial belts ({preferredLocationIds.length} selected)
              </p>
              <div className="mt-3">
                <MultiSelectChips
                  items={tax?.locations ?? []}
                  selectedIds={preferredLocationIds}
                  onChange={setPreferredLocationIds}
                  ariaLabel="Preferred industrial belts"
                />
              </div>
            </div>

            <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
              <Field label="Job search status" htmlFor="prof-search-status">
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
                  placeholder="e.g., 30"
                  value={noticePeriodDays}
                  onChange={(e) => setNoticePeriodDays(e.target.value)}
                />
              </Field>

              <Field label="Expected salary min (INR / yr)" htmlFor="prof-sal-min">
                <TextInput
                  id="prof-sal-min"
                  type="number"
                  min={0}
                  step={50000}
                  placeholder="e.g., 600000"
                  value={expectedSalaryMin}
                  onChange={(e) => setExpectedSalaryMin(e.target.value)}
                />
              </Field>

              <Field label="Expected salary max (INR / yr)" htmlFor="prof-sal-max">
                <TextInput
                  id="prof-sal-max"
                  type="number"
                  min={0}
                  step={50000}
                  placeholder="e.g., 900000"
                  value={expectedSalaryMax}
                  onChange={(e) => setExpectedSalaryMax(e.target.value)}
                />
              </Field>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" loading={saveMutation.isPending} size="lg">
          Save profile &amp; preferences
        </Button>
      </div>

      <ConsentWithdrawCard />
      <AccountDeletionCard />
    </form>
  );
}

function ProfilePhotoCard({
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
    <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
      <ImageUpload
        title="Profile photo"
        hint={
          hasPhoto
            ? "A photo is on file. JPG, PNG, or WebP up to 2 MB — choose a new file to replace it."
            : "JPG, PNG, or WebP up to 2 MB."
        }
        currentUrl={currentUrl}
        fallback={<span aria-hidden="true">{initials}</span>}
        upload={uploadProfilePhoto}
        onUploaded={() =>
          queryClient.invalidateQueries({ queryKey: ["candidate", "profile"] })
        }
        successMessage="Profile photo updated."
      />
    </div>
  );
}

function ConsentWithdrawCard() {
  const [open, setOpen] = useState(false);

  const withdrawMutation = useMutation({
    mutationFn: () => withdrawConsent(),
    onSuccess: ({ withdrawn }) => {
      setOpen(false);
      toast.success(
        withdrawn > 0
          ? "Consent withdrawn. Your profile will no longer be shared."
          : "No active consent to withdraw.",
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Unable to withdraw consent.",
      );
    },
  });

  return (
    <section
      aria-labelledby="consent-withdraw-heading"
      className="rounded-xl border border-border bg-surface p-6 shadow-card"
    >
      <h2
        id="consent-withdraw-heading"
        className="font-display text-base font-semibold text-text"
      >
        Withdraw data-sharing consent
      </h2>
      <p className="mt-1 max-w-xl text-sm text-text-secondary">
        Withdraw the consent you gave to share your profile and resume with hiring
        organizations. You can grant it again when you apply to a job.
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
        description="All your active data-sharing consents will be withdrawn. This is recorded in the audit log."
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
      toast.error(
        err instanceof ApiError ? err.message : "Unable to submit deletion request.",
      );
    },
  });

  return (
    <section
      aria-labelledby="account-deletion-heading"
      className="rounded-xl border border-danger/30 bg-danger-soft/40 p-6"
    >
      <h2
        id="account-deletion-heading"
        className="font-display text-base font-semibold text-text"
      >
        Delete account
      </h2>
      <p className="mt-1 max-w-xl text-sm text-text-secondary">
        Ask us to permanently delete your account and personal data. Your request is
        reviewed by our team before anything is removed.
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
        description="This submits a deletion request for admin review. You can keep using IndustryHires until it is processed."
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
