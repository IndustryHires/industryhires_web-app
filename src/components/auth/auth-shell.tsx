import Link from "next/link";
import type { ReactNode } from "react";
import { ShieldCheck, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { BrandMark } from "@/components/brand-mark";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark href="/" />
          <Link
            href="/jobs"
            className="text-sm font-medium text-text-secondary transition-colors hover:text-accent"
          >
            Browse open roles
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto grid w-full max-w-[1080px] flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-16"
      >
        {/* Left Trust Panel (Desktop) */}
        <aside className="hidden flex-col justify-between rounded-xl border border-border bg-surface p-8 shadow-card lg:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-graphic/35 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-soft-fg">
              <ShieldCheck size={14} weight="fill" aria-hidden="true" />
              Verified Industrial Hiring Ledger
            </span>
            <h2 className="mt-5 font-display text-3xl leading-[1.15] text-text">
              Built for Gujarat’s chemical and manufacturing corridors.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Whether you are a process engineer in Ankleshwar or a verified HR
              team in Dahej, every application passes through operations review
              before explicit employer release.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-text-secondary">
              <li className="flex items-start gap-2.5">
                <CheckCircle
                  size={18}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-trust"
                  aria-hidden="true"
                />
                <span>Explicit candidate consent (v1.0) recorded per application.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle
                  size={18}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-trust"
                  aria-hidden="true"
                />
                <span>Every hiring organization and agency mandate verified by admins.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle
                  size={18}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-trust"
                  aria-hidden="true"
                />
                <span>Zero unfiltered CV dumps — employers see only released shortlists.</span>
              </li>
            </ul>
          </div>
          <p className="mt-8 border-t border-border pt-4 font-mono-code text-xs text-muted-fg">
            Ankleshwar · Panoli · Jhagadia · Dahej
          </p>
        </aside>

        {/* Right Auth Card */}
        <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
          <div className="rounded-xl border border-border bg-surface p-6 shadow-card sm:p-8">
            <h1 className="font-display text-3xl leading-tight text-text">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-fg">{subtitle}</p>
            <div className="mt-6">{children}</div>
            {footer && (
              <div className="mt-6 border-t border-border pt-4 text-sm text-muted-fg">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
