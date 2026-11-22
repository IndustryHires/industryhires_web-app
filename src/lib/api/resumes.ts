import { apiData } from "@/lib/api/client";

export type ResumeDto = {
  id: string;
  fileName: string;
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
export async function uploadResumeFile(file: File) {
  const presign = await presignResume({
    fileName: file.name,
    contentType: file.type || "application/pdf",
    sizeBytes: file.size,
  });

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

  return confirmResume(presign.resumeId);
}
