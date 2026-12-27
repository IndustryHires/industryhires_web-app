"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col justify-center px-5 py-16"
    >
      <div role="alert">
        <h1 className="display text-4xl sm:text-5xl">This page did not load</h1>
        <p className="mt-4 text-lg text-text-secondary">
          Something went wrong on our side. Try again, or go back to the homepage.
        </p>
      </div>
      <div className="mt-7 flex flex-wrap gap-2">
        <Button type="button" size="lg" onClick={retry}>
          Try again
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link href="/">Go to homepage</Link>
        </Button>
      </div>
    </main>
  );
}
