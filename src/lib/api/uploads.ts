import { IMAGE_UPLOAD_MAX_BYTES, IMAGE_UPLOAD_TYPES } from "@/lib/profile-options";
import type { ImageContentType, PresignedUpload } from "@/lib/api/types";

/** Validates an image file client-side and returns its (narrowed) content type. */
export function assertUploadableImage(file: File): ImageContentType {
  if (!(IMAGE_UPLOAD_TYPES as readonly string[]).includes(file.type)) {
    throw new Error("Use a JPG, PNG, or WebP image.");
  }
  if (file.size < 1 || file.size > IMAGE_UPLOAD_MAX_BYTES) {
    throw new Error("Image must be 2 MB or smaller.");
  }
  return file.type as ImageContentType;
}

/**
 * presign → PUT to storage → confirm. `presign` and `confirm` hit the API;
 * the PUT goes straight to the returned signed URL.
 */
export async function uploadImageWithPresign<TConfirmed>(
  file: File,
  handlers: {
    presign: (input: {
      fileName: string;
      contentType: ImageContentType;
      sizeBytes: number;
    }) => Promise<PresignedUpload>;
    confirm: (objectKey: string) => Promise<TConfirmed>;
  },
): Promise<TConfirmed> {
  const contentType = assertUploadableImage(file);
  const { objectKey, uploadUrl } = await handlers.presign({
    fileName: file.name,
    contentType,
    sizeBytes: file.size,
  });

  const put = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": contentType },
  });
  if (!put.ok) {
    throw new Error(`Image upload failed (${put.status}).`);
  }

  return handlers.confirm(objectKey);
}
