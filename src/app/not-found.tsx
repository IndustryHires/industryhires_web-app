import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { boardClass } from "@/lib/board";
import "./(public)/board.css";

export default function NotFound() {
  return (
    <div className={`${boardClass} flex min-h-screen flex-col`}>
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-6"
      >
        <h1 className="font-display text-4xl leading-tight">Page not found</h1>
        <p className="mt-3 text-base leading-relaxed">
          The job may have closed, or the link may be out of date.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/jobs">Find jobs</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Go to homepage</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
