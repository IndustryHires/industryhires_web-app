import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-6"
      >
        <p className="font-mono-code text-xs font-semibold uppercase tracking-widest text-accent">
          404 · Page Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-text">
          We couldn’t find that page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-fg">
          The role may have closed, expired, or the link may be out of date.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/jobs">Browse open roles</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Return home</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
