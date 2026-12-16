"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { UploadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { ApiError } from "@/lib/api/client";
import { IMAGE_UPLOAD_TYPES } from "@/lib/profile-options";

/**
 * Avatar/logo uploader. The parent supplies `upload` (presign → PUT → confirm);
 * the picked file is previewed locally because signed GET URLs expire quickly.
 */
export function ImageUpload({
  title,
  hint,
  currentUrl,
  fallback,
  upload,
  onUploaded,
  disabled = false,
  successMessage,
  shape = "circle",
}: {
  title: string;
  hint: string;
  currentUrl?: string | null;
  fallback: ReactNode;
  upload: (file: File) => Promise<unknown>;
  onUploaded?: () => void;
  disabled?: boolean;
  successMessage: string;
  shape?: "circle" | "square";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    },
    [localPreview],
  );

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      await upload(file);
      return URL.createObjectURL(file);
    },
    onSuccess: (previewUrl) => {
      setLocalPreview(previewUrl);
      toast.success(successMessage);
      onUploaded?.();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Upload failed. Please try again.",
      );
    },
  });

  const src = localPreview ?? currentUrl ?? null;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className={cn(
          "flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-border bg-subtle text-lg font-semibold text-muted-fg",
          shape === "circle" ? "rounded-full" : "rounded-xl",
        )}
      >
        {src ? (
          // Signed storage URLs are not in next/image remotePatterns.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={`${title} preview`} className="h-full w-full object-cover" />
        ) : (
          fallback
        )}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-text">{title}</p>
        <p className="mt-0.5 text-xs text-muted-fg">{hint}</p>
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_UPLOAD_TYPES.join(",")}
          className="sr-only"
          aria-label={`Choose ${title.toLowerCase()} file`}
          disabled={disabled || mutation.isPending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) mutation.mutate(file);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-2.5"
          loading={mutation.isPending}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <UploadSimple size={14} aria-hidden="true" />
          {src ? "Replace image" : "Upload image"}
        </Button>
      </div>
    </div>
  );
}
