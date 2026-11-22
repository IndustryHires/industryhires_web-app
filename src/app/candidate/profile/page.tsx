"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput, TextTextarea } from "@/components/ui/field";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getMyCandidateProfile,
  updateMyCandidateProfile,
  type CandidateProfileDto,
} from "@/lib/api/candidates";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/components/auth/auth-provider";

export default function CandidateProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<CandidateProfileDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    getMyCandidateProfile(controller.signal)
      .then(setProfile)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load profile.");
      });
    return () => controller.abort();
  }, [reload]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile) return;
    setPending(true);
    setSaved(false);
    setError(null);
    const data = new FormData(e.currentTarget);
    try {
      const updated = await updateMyCandidateProfile({
        fullName: String(data.get("fullName") || "").trim(),
        currentCity: String(data.get("currentCity") || "").trim() || null,
        designation: String(data.get("designation") || "").trim() || null,
        currentCompany: String(data.get("currentCompany") || "").trim() || null,
        totalExperienceYears: Number(data.get("totalExperienceYears") || 0),
        specialization: String(data.get("specialization") || "").trim() || null,
      });
      setProfile(updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save profile.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Profile"
        title="Your plant profile"
        description="Employers only see this after IndustryHires releases an application."
      />
      {error && !profile ? (
        <ErrorPanel body={error} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {!profile && !error ? <ListSkeleton rows={3} /> : null}
      {profile ? (
        <form
          className="max-w-xl space-y-4 rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard-sm"
          onSubmit={onSubmit}
        >
          <Field label="Full name" htmlFor="fullName">
            <TextInput
              id="fullName"
              name="fullName"
              defaultValue={profile.fullName}
              required
            />
          </Field>
          <Field label="Email" htmlFor="email" hint="Managed via account settings.">
            <TextInput
              id="email"
              name="email"
              type="email"
              defaultValue={user?.email ?? ""}
              disabled
            />
          </Field>
          <Field label="Current city" htmlFor="currentCity">
            <TextInput
              id="currentCity"
              name="currentCity"
              defaultValue={profile.currentCity ?? ""}
              placeholder="Ankleshwar"
            />
          </Field>
          <Field label="Designation" htmlFor="designation">
            <TextInput
              id="designation"
              name="designation"
              defaultValue={profile.designation ?? ""}
              placeholder="Shift Supervisor"
            />
          </Field>
          <Field label="Current company" htmlFor="currentCompany">
            <TextInput
              id="currentCompany"
              name="currentCompany"
              defaultValue={profile.currentCompany ?? ""}
            />
          </Field>
          <Field label="Years of experience" htmlFor="totalExperienceYears">
            <TextInput
              id="totalExperienceYears"
              name="totalExperienceYears"
              type="number"
              min={0}
              step="0.5"
              defaultValue={Number(profile.totalExperienceYears ?? 0)}
            />
          </Field>
          <Field label="Specialization / notes" htmlFor="specialization">
            <TextTextarea
              id="specialization"
              name="specialization"
              defaultValue={profile.specialization ?? ""}
              placeholder="Batch reactors, EHS near-miss close-outs…"
            />
          </Field>
          {error ? (
            <p className="text-sm font-medium text-danger" role="alert">
              {error}
            </p>
          ) : null}
          {saved ? (
            <p className="text-sm font-medium text-trust" role="status">
              Profile saved.
            </p>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      ) : null}
    </>
  );
}
