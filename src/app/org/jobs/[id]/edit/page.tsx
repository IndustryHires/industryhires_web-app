"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "@phosphor-icons/react";
import { toast } from "sonner";
import { JobForm, type JobFormSubmission } from "@/components/org/job-form";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyOrganization } from "@/lib/api/organizations";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { getOrgJob, submitOrgJob, updateOrgJob } from "@/lib/api/jobs";
import { ApiError } from "@/lib/api/client";

export default function EditOrgJobPage() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });
  const jobQuery = useQuery({
    queryKey: ["org", "job", jobId],
    queryFn: ({ signal }) => getOrgJob(jobId, signal),
    enabled: Boolean(jobId),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ payload, submitAfterSave }: JobFormSubmission) => {
      await updateOrgJob(jobId, payload);
      if (submitAfterSave) {
        await submitOrgJob(jobId);
      }
      return { submitted: submitAfterSave };
    },
    onSuccess: ({ submitted }) => {
      queryClient.invalidateQueries({ queryKey: ["org", "job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      toast.success(
        submitted ? "Job updated and submitted for moderation." : "Changes saved.",
      );
      router.push(`/org/jobs/${jobId}`);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not update job.");
    },
  });

  if (orgQuery.isLoading || taxQuery.isLoading || jobQuery.isLoading) {
    return <ListSkeleton rows={3} />;
  }
  if (orgQuery.isError || jobQuery.isError || !orgQuery.data || !taxQuery.data || !jobQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load job for editing."
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/org/jobs/${jobId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to role
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-text">
          Edit role
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Update draft, rejected, or paused opening details before submitting for moderation.
        </p>
      </div>

      <JobForm
        org={orgQuery.data.organization}
        taxonomies={taxQuery.data}
        initialJob={jobQuery.data}
        submitting={updateMutation.isPending}
        submitLabel="Save changes"
        onSubmit={(data) => updateMutation.mutate(data)}
      />
    </div>
  );
}
