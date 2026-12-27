"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { JobForm, type JobFormSubmission } from "@/components/org/job-form";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyOrganization } from "@/lib/api/organizations";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { createOrgJob, submitOrgJob } from "@/lib/api/jobs";
import { errorText } from "@/lib/api/client";

export default function NewOrgJobPage() {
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

  const createMutation = useMutation({
    mutationFn: async ({ payload, submitAfterSave }: JobFormSubmission) => {
      const created = await createOrgJob(payload);
      if (!submitAfterSave) return { created, submitted: false, submitError: null };
      try {
        await submitOrgJob(created.id);
        return { created, submitted: true, submitError: null };
      } catch (err) {
        // The draft exists. Go to its page, so trying again does not create a second job.
        return {
          created,
          submitted: false,
          submitError: errorText(err, "We could not submit it."),
        };
      }
    },
    onSuccess: ({ created, submitted, submitError }) => {
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      if (submitError) {
        toast.error(`${submitError} Your draft is saved. Submit it again from this page.`);
      } else {
        toast.success(submitted ? "Job sent for review." : "Draft saved.");
      }
      router.push(`/org/jobs/${created.id}`);
    },
    onError: (err) => toast.error(errorText(err, "Could not save the job.")),
  });

  if (orgQuery.isLoading || taxQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data || !taxQuery.data) {
    return (
      <ErrorPanel
        title="Could not load the form"
        message="Check your connection and try again."
        onRetry={() => {
          orgQuery.refetch();
          taxQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-3">
      <BackLink href="/org/jobs">All jobs</BackLink>
      <PageHeader
        title="Post a job"
        description="Clear details help us find the right people. We review the job before it goes live."
      />

      <JobForm
        org={orgQuery.data.organization}
        taxonomies={taxQuery.data}
        submitting={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />
    </div>
  );
}
