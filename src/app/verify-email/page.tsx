"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { verifyEmail } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

function VerifyBody() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        if (!cancelled) {
          setStatus("error");
          setMessage("This verification link is missing a token.");
        }
        return;
      }
      try {
        await verifyEmail(token);
        if (!cancelled) setStatus("ok");
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setMessage(
            err instanceof ApiError
              ? err.message
              : "This verification link is invalid or expired.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === "loading") {
    return <p className="text-mute">Verifying your email…</p>;
  }

  if (status === "error") {
    return (
      <div className="rounded-[4px] border-2 border-danger bg-paper-elevated p-5">
        <h2 className="font-display text-xl font-bold">Link invalid</h2>
        <p className="mt-2 text-sm text-mute">{message}</p>
        <Button className="mt-5" asChild>
          <Link href="/login">Go to log in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-[4px] border-2 border-trust bg-paper-elevated p-5 shadow-hard-sm">
      <h2 className="font-display text-xl font-bold">Email verified</h2>
      <p className="mt-2 text-sm text-mute">
        You’re confirmed. Applications and employer notices can now reach this inbox.
      </p>
      <Button className="mt-5" asChild>
        <Link href="/login">Continue to log in</Link>
      </Button>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify email"
      description="Deep link from the verification email — token is read from the URL."
    >
      <Suspense fallback={<p className="text-mute">Verifying your email…</p>}>
        <VerifyBody />
      </Suspense>
    </AuthShell>
  );
}
