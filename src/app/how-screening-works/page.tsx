import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export const metadata = {
  title: "How screening works",
};

export default function HowScreeningWorksPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          How screening works
        </h1>
        <ol className="mt-8 max-w-xl list-decimal space-y-4 pl-5 text-base leading-relaxed text-ink">
          <li>A candidate applies with a ready resume and consent.</li>
          <li>IndustryHires admins review the application and add screening notes.</li>
          <li>Only released applications become visible to the hiring organisation.</li>
          <li>Employers schedule interviews and record outcomes from that released set.</li>
        </ol>
        <Link
          href="/"
          className="mt-10 inline-flex min-h-12 items-center font-semibold underline-offset-4 hover:underline"
        >
          ← Back to IndustryHires
        </Link>
      </main>
    </>
  );
}
