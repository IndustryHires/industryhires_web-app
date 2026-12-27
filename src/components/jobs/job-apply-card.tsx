"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { accountRoleLabel } from "@/lib/labels";
import { useMyApplication } from "@/lib/use-my-application";

/** Pay and the apply button. Changes with who is signed in. */
export function JobApplyCard({
  jobId,
  pay,
  closes,
}: {
  jobId: string;
  pay: string | null;
  closes: string | null;
}) {
  const { user, ready, homePath } = useAuth();
  const mine = useMyApplication(jobId);
  const applyHref = `/jobs/${jobId}/apply`;

  function action() {
    if (!ready) return <div className="h-13 rounded-full bg-white/10" />;
    if (mine) {
      return (
        <>
          <p className="text-lg">You have already applied for this job.</p>
          <Link href={`/candidate/applications/${mine.id}`} className="button button-yellow w-full">
            See your application
          </Link>
        </>
      );
    }
    if (user?.role === "CANDIDATE") {
      return (
        <Link href={applyHref} className="button button-yellow w-full">
          Apply now
        </Link>
      );
    }
    if (user) {
      return (
        <>
          <p className="text-lg">
            You are signed in with a {accountRoleLabel(user.role)?.toLowerCase()} account. Only job
            seekers can apply.
          </p>
          <Link href={homePath} className="button button-white w-full">
            My dashboard
          </Link>
        </>
      );
    }
    return (
      <>
        <Link
          href={`/login?next=${encodeURIComponent(applyHref)}`}
          className="button button-yellow w-full"
        >
          Log in to apply
        </Link>
        <Link href="/register?role=candidate" className="button button-white w-full">
          Create a profile
        </Link>
      </>
    );
  }

  return (
    <aside
      aria-label="Apply"
      className="tile-body tone-black on-dark h-auto! lg:sticky! lg:top-20 lg:p-9!"
    >
      <p className="display text-4xl text-balance">{pay ?? "Pay not shown"}</p>
      {closes && (
        <p data-visual-mask className="mt-5 text-lg">
          Apply by {closes}
        </p>
      )}
      <div className="mt-7 grid gap-3">{action()}</div>
      <p className="mt-6 border-t border-white/20 pt-5">
        We screen your application first. The employer sees your resume and phone number only if we
        shortlist you.{" "}
        <Link href="/how-screening-works" className="font-bold underline underline-offset-4">
          How screening works
        </Link>
      </p>
    </aside>
  );
}
