import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/public-page";
import "./(public)/site.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="board flex flex-1 flex-col">
      <PublicPage>
        <div className="page-copy">
          <h1 className="display page-title">Page not found</h1>
          <p className="page-lead">The job may have closed, or the link may be out of date.</p>
          <div className="actions">
            <Link href="/jobs" className="button button-ink">
              Find jobs
            </Link>
            <Link href="/" className="button button-white">
              Go to homepage
            </Link>
          </div>
        </div>
      </PublicPage>
    </div>
  );
}
