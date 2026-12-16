import { apiData } from "@/lib/api/client";

export type ResumeDto = {
  id: string;
  fileName: string;
  contentType?: string;
  status: string;
  isDefault: boolean;
  createdAt: string;
  sizeBytes?: number;
};

export async function listResumes(signal?: AbortSignal) {
  return apiData<ResumeDto[]>("/resumes", { auth: true, signal });
}

export async function setDefaultResume(resumeId: string) {
  return apiData<ResumeDto>(`/resumes/${resumeId}/default`, {
    method: "PATCH",
    auth: true,
  });
}

export async function deleteResume(resumeId: string) {
  return apiData<{ message?: string }>(`/resumes/${resumeId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getResumeDownloadUrl(resumeId: string, applicationId?: string) {
  const qs = applicationId
    ? `?applicationId=${encodeURIComponent(applicationId)}`
    : "";
  return apiData<{ url: string; expiresInSeconds: number }>(
    `/resumes/${resumeId}/download-url${qs}`,
    { auth: true },
  );
}

export async function presignResume(input: {
  fileName: string;
  contentType: string;
  sizeBytes: number;
}) {
  return apiData<{
    resumeId: string;
    objectKey: string;
    uploadUrl: string;
  }>("/resumes/presign", {
    method: "POST",
    auth: true,
    body: input,
  });
}

export async function confirmResume(resumeId: string) {
  return apiData<ResumeDto>("/resumes/confirm", {
    method: "POST",
    auth: true,
    body: { resumeId },
  });
}

/** Browser PUT to R2, then confirm with API. */
export async function uploadResumeFile(
  file: File,
  onStage?: (stage: "presign" | "upload" | "confirm") => void,
) {
  onStage?.("presign");
  const presign = await presignResume({
    fileName: file.name,
    contentType: file.type || "application/pdf",
    sizeBytes: file.size,
  });

  onStage?.("upload");
  const put = await fetch(presign.uploadUrl, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type || "application/pdf",
    },
  });
  if (!put.ok) {
    throw new Error(`Upload to storage failed (${put.status})`);
  }

  onStage?.("confirm");
  return confirmResume(presign.resumeId);
}
