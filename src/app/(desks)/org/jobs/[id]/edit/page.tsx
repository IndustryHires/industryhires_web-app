"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { JobForm, type JobFormSubmission } from "@/components/org/job-form";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page";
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
      toast.success(submitted ? "Job sent for review." : "Changes saved.");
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
        title="Could not load this job"
        message="Check your connection and try again."
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-3">
      <BackLink href={`/org/jobs/${jobId}`}>Back to the job</BackLink>
      <PageHeader title="Edit job" />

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
