"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { ImageUpload } from "@/components/ui/image-upload";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getMyOrganization,
  updateMyOrganization,
  uploadOrgLogo,
} from "@/lib/api/organizations";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { ApiError } from "@/lib/api/client";
import type { TaxonomyBundle } from "@/lib/api/types";

type MyOrganizationData = Awaited<ReturnType<typeof getMyOrganization>>;

export default function OrgProfilePage() {
  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });

  if (orgQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load organization profile."
        onRetry={() => orgQuery.refetch()}
      />
    );
  }

  return (
    <OrgProfileForm
      key={orgQuery.data.organization.id}
      data={orgQuery.data}
      tax={taxQuery.data}
    />
  );
}

function OrgProfileForm({
  data,
  tax,
}: {
  data: MyOrganizationData;
  tax?: TaxonomyBundle;
}) {
  const queryClient = useQueryClient();
  const { organization: org, membership, logoUrl } = data;
  const canEdit = membership.role === "OWNER" || membership.role === "ADMIN";

  const [name, setName] = useState(org.name ?? "");
  const [industryId, setIndustryId] = useState(
    org.industryId ?? org.industry?.id ?? "",
  );
  const [industrialAreaId, setIndustrialAreaId] = useState(
    org.industrialAreaId ?? org.industrialArea?.id ?? "",
  );
  const [contactPersonName, setContactPersonName] = useState(
    org.contactPersonName ?? "",
  );
  const [hrEmail, setHrEmail] = useState(org.hrEmail ?? "");
  const [businessDetails, setBusinessDetails] = useState(
    org.businessDetails ?? "",
  );
  const [website, setWebsite] = useState(org.website ?? "");
  const [address, setAddress] = useState(org.address ?? "");
  const [description, setDescription] = useState(org.description ?? "");

  const saveMutation = useMutation({
    mutationFn: () => {
      const trimmedName = name.trim();
      const trimmedContact = contactPersonName.trim();
      const trimmedHrEmail = hrEmail.trim();
      if (trimmedName.length < 2) {
        throw new Error("Organization name must be at least 2 characters.");
      }
      if (trimmedContact && trimmedContact.length < 2) {
        throw new Error("Contact person name must be at least 2 characters.");
      }
      if (trimmedHrEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedHrEmail)) {
        throw new Error("Enter a valid HR email address.");
      }
      return updateMyOrganization({
        name: trimmedName,
        contactPersonName: trimmedContact || null,
        hrEmail: trimmedHrEmail || null,
        businessDetails: businessDetails.trim() || null,
        industryId: industryId || null,
        industrialAreaId: industrialAreaId || null,
        website: website.trim() || null,
        address: address.trim() || null,
        description: description.trim() || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "me"] });
      toast.success("Organization profile updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Could not update profile.",
      );
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-text">
              Organization Profile
            </h1>
            <StatusBadge status={org.type} />
            <StatusBadge status={org.verificationStatus} />
          </div>
          <p className="mt-1 text-sm text-muted-fg">
            Maintain accurate plant location, sector, and company information shown on verified openings.
          </p>
        </div>
      </div>

      {!canEdit && (
        <div className="rounded-xl border border-border bg-subtle/70 p-4 text-xs text-text-secondary">
          You have <strong className="text-text">Recruiter</strong> access. Only organization Owners and Admins can edit organization details.
        </div>
      )}

      <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
        <ImageUpload
          title="Organization logo"
          hint={
            logoUrl
              ? "JPG, PNG, or WebP up to 2 MB. Choose a new file to replace the current logo."
              : "JPG, PNG, or WebP up to 2 MB."
          }
          currentUrl={logoUrl}
          fallback={<span aria-hidden="true">{org.name.slice(0, 2).toUpperCase()}</span>}
          shape="square"
          disabled={!canEdit}
          upload={uploadOrgLogo}
          onUploaded={() => queryClient.invalidateQueries({ queryKey: ["org", "me"] })}
          successMessage="Organization logo updated."
        />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Organization name" htmlFor="org-name" required>
            <TextInput
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canEdit}
              required
            />
          </Field>

          <Field label="Contact person name" htmlFor="org-contact">
            <TextInput
              id="org-contact"
              autoComplete="name"
              placeholder="e.g., Meera Shah"
              value={contactPersonName}
              onChange={(e) => setContactPersonName(e.target.value)}
              disabled={!canEdit}
            />
          </Field>

          <Field
            label="HR email"
            htmlFor="org-hr-email"
            hint="Where hiring updates are sent."
          >
            <TextInput
              id="org-hr-email"
              type="email"
              placeholder="hr@example.com"
              value={hrEmail}
              onChange={(e) => setHrEmail(e.target.value)}
              disabled={!canEdit}
            />
          </Field>

          <Field label="Website URL" htmlFor="org-website" hint="Include https://">
            <TextInput
              id="org-website"
              type="url"
              placeholder="https://example.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              disabled={!canEdit}
            />
          </Field>

          <Field label="Industrial belt (GIDC)" htmlFor="org-area">
            <Select
              id="org-area"
              value={industrialAreaId}
              onChange={(e) => setIndustrialAreaId(e.target.value)}
              disabled={!canEdit}
            >
              <option value="">Select industrial area</option>
              {(tax?.locations ?? []).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Industry sector" htmlFor="org-industry">
            <Select
              id="org-industry"
              value={industryId}
              onChange={(e) => setIndustryId(e.target.value)}
              disabled={!canEdit}
            >
              <option value="">Select industry</option>
              {(tax?.industries ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Plant / Office address" htmlFor="org-address">
          <TextInput
            id="org-address"
            placeholder="Plot No., GIDC Industrial Estate, Bharuch, Gujarat"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={!canEdit}
          />
        </Field>

        <Field label="About the organization" htmlFor="org-desc">
          <TextArea
            id="org-desc"
            rows={4}
            placeholder="Overview of plant operations, product lines, safety certifications, or agency specialization…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={!canEdit}
          />
        </Field>

        <Field
          label="Business details"
          htmlFor="org-business"
          hint="Registration numbers, certifications, or client sectors — used during verification."
        >
          <TextArea
            id="org-business"
            rows={4}
            maxLength={5000}
            placeholder="e.g., CIN, GST number, ISO certifications, installed capacity…"
            value={businessDetails}
            onChange={(e) => setBusinessDetails(e.target.value)}
            disabled={!canEdit}
          />
        </Field>

        {canEdit && (
          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" loading={saveMutation.isPending} size="md">
              Save organization profile
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
