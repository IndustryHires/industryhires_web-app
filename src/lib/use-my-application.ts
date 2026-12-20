"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { listMyApplications } from "@/lib/api/applications";

/** The signed-in candidate's application for a job, if they have one. */
export function useMyApplication(jobId: string) {
  const { user, ready } = useAuth();
  const query = useQuery({
    queryKey: ["candidate", "applications", "for-job", jobId],
    queryFn: async ({ signal }) => {
      const res = await listMyApplications("page=1&limit=100", signal);
      return res.data.find((a) => a.job?.id === jobId) ?? null;
    },
    enabled: ready && user?.role === "CANDIDATE",
  });
  return query.data ?? null;
}
