"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput, TextSelect, TextTextarea } from "@/components/ui/field";
import { ApiError } from "@/lib/api/client";
import { createOrgJob } from "@/lib/api/jobs";
import { fetchTaxonomies } from "@/lib/api/taxonomy";
import type { TaxonomyBundle } from "@/lib/api/types";

export default function NewOrgJobPage() {
  const router = useRouter();
  const [tax, setTax] = useState<TaxonomyBundle | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchTaxonomies(controller.signal)
      .then(setTax)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Could not load locations and taxonomies.");
      });
    return () => controller.abort();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") || "").trim();
    const description = String(data.get("description") || "").trim();
    const locationId = String(data.get("locationId") || "") || undefined;
    const departmentId = String(data.get("departmentId") || "") || undefined;
    const industryId = String(data.get("industryId") || "") || undefined;
    const experienceMinYears = Number(data.get("experienceMinYears") || 0);
    const experienceMaxYears = Number(data.get("experienceMaxYears") || 0);

    if (title.length < 2 || description.length < 10) {
      setError("Title and a fuller description are required.");
      return;
    }

    setPending(true);
    try {
      const job = await createOrgJob({
        title,
        designation: title,
        description,
        locationId,
        departmentId,
        industryId,
        experienceMinYears: Number.isFinite(experienceMinYears)
          ? experienceMinYears
          : undefined,
        experienceMaxYears: Number.isFinite(experienceMaxYears)
          ? experienceMaxYears
          : undefined,
        employmentType: "FULL_TIME",
        openings: 1,
      });
      router.push(`/org/jobs/${job.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save draft.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="New job"
        title="Draft a role"
        description="Saved as DRAFT. Submit for review from the job manage screen after your org is verified."
        actions={
          <Button variant="secondary" asChild>
            <Link href="/org/jobs">Cancel</Link>
          </Button>
        }
      />
      <form
        className="max-w-2xl space-y-4 rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard-sm"
        onSubmit={onSubmit}
      >
        <Field label="Job title" htmlFor="title">
          <TextInput
            id="title"
            name="title"
            required
            placeholder="Shift Supervisor — Batch Production"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location" htmlFor="locationId">
            <TextSelect id="locationId" name="locationId">
              <option value="">Select belt</option>
              {tax?.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Department" htmlFor="departmentId">
            <TextSelect id="departmentId" name="departmentId">
              <option value="">Select department</option>
              {tax?.departments.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Industry" htmlFor="industryId">
            <TextSelect id="industryId" name="industryId">
              <option value="">Select industry</option>
              {tax?.industries.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Experience min (years)" htmlFor="experienceMinYears">
            <TextInput
              id="experienceMinYears"
              name="experienceMinYears"
              type="number"
              min={0}
              defaultValue={2}
            />
          </Field>
          <Field label="Experience max (years)" htmlFor="experienceMaxYears">
            <TextInput
              id="experienceMaxYears"
              name="experienceMaxYears"
              type="number"
              min={0}
              defaultValue={6}
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="description">
          <TextTextarea
            id="description"
            name="description"
            required
            placeholder="What the person owns on-site…"
          />
        </Field>
        {error ? (
          <p className="text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending || !tax}>
          {pending ? "Saving draft…" : "Save draft"}
        </Button>
      </form>
    </>
  );
}
