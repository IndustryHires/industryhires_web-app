"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import {
  login,
  registerAgency,
  registerCandidate,
  registerCompany,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { homeForRole } from "@/lib/api/session";

type Role = "candidate" | "company" | "agency";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [role, setRole] = useState<Role>("candidate");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const phone = String(data.get("phone") || "").trim() || undefined;

    if (!email || password.length < 8) {
      setError("Use a valid email and a password of at least 8 characters.");
      return;
    }

    setPending(true);
    try {
      if (role === "candidate") {
        const fullName = String(data.get("fullName") || "").trim();
        if (fullName.length < 2) {
          setError("Enter your full name.");
          setPending(false);
          return;
        }
        await registerCandidate({ email, password, fullName, phone });
      } else {
        const organizationName = String(data.get("organizationName") || "").trim();
        if (!organizationName) {
          setError("Enter an organisation name.");
          setPending(false);
          return;
        }
        if (role === "company") {
          await registerCompany({ email, password, organizationName, phone });
        } else {
          await registerAgency({ email, password, organizationName, phone });
        }
      }

      const session = await login(email, password);
      setSession(session);
      router.push(homeForRole(session.user.role));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not create account. Is the API running?",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      description="Pick how you hire or get hired. Admin accounts are never created here."
    >
      <div className="mb-6 grid grid-cols-3 gap-2" role="tablist" aria-label="Account type">
        {(
          [
            ["candidate", "Candidate"],
            ["company", "Company"],
            ["agency", "Agency"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={role === id}
            className={`min-h-11 rounded-[4px] border-2 px-2 text-sm font-semibold ${
              role === id
                ? "border-ink bg-ink text-paper"
                : "border-mist bg-paper-elevated text-ink hover:border-ink"
            }`}
            onClick={() => setRole(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        {role === "candidate" ? (
          <Field label="Full name" htmlFor="fullName">
            <TextInput id="fullName" name="fullName" required placeholder="Aryan Patel" />
          </Field>
        ) : (
          <Field
            label={role === "agency" ? "Agency name" : "Company name"}
            htmlFor="organizationName"
          >
            <TextInput
              id="organizationName"
              name="organizationName"
              required
              placeholder={
                role === "agency" ? "West Belt Talent Partners" : "Narmada Specialty Chem"
              }
            />
          </Field>
        )}
        <Field label="Email" htmlFor="email">
          <TextInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone" htmlFor="phone" hint="Optional">
          <TextInput id="phone" name="phone" type="tel" placeholder="9876543210" />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters">
          <TextInput
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>
        {error ? (
          <p className="text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Creating…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-mute">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
