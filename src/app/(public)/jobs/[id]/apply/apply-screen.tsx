"use client";

import { useParams } from "next/navigation";
import { RequireAuth } from "@/components/auth/auth-provider";
import { ApplyForm } from "@/components/jobs/apply-form";

export function ApplyScreen() {
  const { id } = useParams<{ id: string }>();
  return (
    <RequireAuth roles={["CANDIDATE"]}>
      <ApplyForm jobId={id} />
    </RequireAuth>
  );
}
