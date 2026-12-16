"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "@phosphor-icons/react";
import { toast } from "sonner";
import { JobForm, type JobFormSubmission } from "@/components/org/job-form";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyOrganization } from "@/lib/api/organizations";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { createOrgJob, submitOrgJob } from "@/lib/api/jobs";
import { ApiError } from "@/lib/api/client";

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
      if (!submitAfterSave) {
        return { created, submitted: false as const };
      }
      try {
        await submitOrgJob(created.id);
        return { created, submitted: true as const };
      } catch (err) {
        // Draft exists — send the user to the detail page so a retry
        // doesn't create a duplicate job.
        queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
        toast.error(
          err instanceof ApiError
            ? `${err.message} Draft saved — finish required fields and submit from the job page.`
            : "Draft saved, but submit for review failed. Finish it from the job page.",
        );
        router.push(`/org/jobs/${created.id}`);
        throw err;
      }
    },
    onSuccess: ({ created, submitted }) => {
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      toast.success(
        submitted
          ? "Job created and submitted for admin moderation."
          : "Job draft saved.",
      );
      router.push(`/org/jobs/${created.id}`);
    },
    onError: (err) => {
      // Submit-after-create failures already navigate + toast above.
      if (
        err instanceof ApiError &&
        /Draft saved/i.test(err.message)
      ) {
        return;
      }
      // Only toast create failures that never produced a job id.
      if (!(err instanceof Error && /Draft saved/i.test(String(err)))) {
        toast.error(
          err instanceof ApiError ? err.message : "Unable to save job.",
        );
      }
    },
  });

  if (orgQuery.isLoading || taxQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data || !taxQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load job composer."
        onRetry={() => {
          orgQuery.refetch();
          taxQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/org/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to Jobs
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-text">
          Create a new role
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Specify industrial requirements clearly so IndustryHires can screen applicants accurately.
        </p>
      </div>

      <JobForm
        org={orgQuery.data.organization}
        taxonomies={taxQuery.data}
        submitting={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />
    </div>
  );
}
