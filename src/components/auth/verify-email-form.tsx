"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { Notice } from "@/components/ui/page";
import { resendVerification, verifyEmail } from "@/lib/api/auth";
import { errorText } from "@/lib/api/client";

export function VerifyEmailForm() {
  const token = useSearchParams().get("token")?.trim() ?? "";
  const [state, setState] = useState<"checking" | "done" | "failed">(token ? "checking" : "failed");
  const [problem, setProblem] = useState("Part of the link is missing.");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmail(token)
      .then(() => active && setState("done"))
      .catch((err) => {
        if (!active) return;
        setProblem(errorText(err, "This link is wrong or has expired."));
        setState("failed");
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function resend(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await resendVerification(email.trim());
      toast.success("If this account needs it, a new link is on its way.");
      setEmail("");
    } catch (err) {
      toast.error(errorText(err, "We could not send the email. Please try again."));
    } finally {
      setSending(false);
    }
  }

  if (state === "checking") {
    return (
      <div role="status">
        <Notice>Checking your link.</Notice>
      </div>
    );
  }

  if (state === "done") {
    return (
      <div role="status">
        <Notice
          tone="trust"
          title="Your email is confirmed"
          action={
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          }
        >
          You can now use your account.
        </Notice>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div role="alert">
        <Notice tone="danger" title="We could not confirm your email">
          {problem}
        </Notice>
      </div>
      <form onSubmit={resend} className="space-y-5">
        <Field
          label="Email address"
          htmlFor="resend-email"
          hint="We will send a new link to this address."
          required
        >
          <TextInput
            id="resend-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={sending}>
          Send a new link
        </Button>
      </form>
    </div>
  );
}
