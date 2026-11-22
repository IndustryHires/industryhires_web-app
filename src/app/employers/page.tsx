import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function EmployersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mute">
          For employers & agencies
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Hire from a screened shortlist — not an open CV flood.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-mute">
          Post roles for Ankleshwar, Panoli, Jhagadia and Dahej. IndustryHires reviews every
          application before your team sees a candidate.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/register">Create employer account</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/login">Log in to employer desk</Link>
          </Button>
        </div>
        <ol className="mt-14 max-w-2xl space-y-4 border-t-2 border-ink pt-8">
          <li className="grid gap-1 sm:grid-cols-[6rem_1fr]">
            <span className="font-display text-2xl font-bold">01</span>
            <p>Verify your company or agency.</p>
          </li>
          <li className="grid gap-1 sm:grid-cols-[6rem_1fr]">
            <span className="font-display text-2xl font-bold">02</span>
            <p>Draft roles and submit them for moderation.</p>
          </li>
          <li className="grid gap-1 sm:grid-cols-[6rem_1fr]">
            <span className="font-display text-2xl font-bold">03</span>
            <p>Work only released applications — interview and record outcomes.</p>
          </li>
        </ol>
      </main>
    </>
  );
}
