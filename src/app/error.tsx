"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ErrorPanel } from "@/components/ui/state-panel";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-16">
      <ErrorPanel
        title="An unexpected error occurred"
        message={
          error.message ||
          "We hit an unexpected issue loading this view. Try refreshing or returning home."
        }
        onRetry={reset}
      />
      <div className="mt-4">
        <Button asChild variant="secondary" size="sm">
          <Link href="/">Back to homepage</Link>
        </Button>
      </div>
    </div>
  );
}
