"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { Suspense, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useAuth } from "@/components/auth/auth-provider";
import { duration, ease } from "@/lib/motion";

export type NavItem = { href: string; label: string };

export function AppShell({
  area,
  nav,
  children,
}: {
  area: "Candidate" | "Employer" | "Admin";
  nav: NavItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Suspense fallback={<ShellHeaderFallback area={area} />}>
        <ShellHeader area={area} nav={nav} />
      </Suspense>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </div>
    </div>
  );
}

function ShellHeaderFallback({ area }: { area: string }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
            IndustryHires
          </span>
          <span className="hidden rounded-[4px] border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] sm:inline">
            {area}
          </span>
        </div>
      </div>
    </header>
  );
}

function ShellHeader({
  area,
  nav,
}: {
  area: string;
  nav: NavItem[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  async function onLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="font-display text-lg font-extrabold tracking-tight sm:text-xl"
          >
            IndustryHires
          </Link>
          <span className="hidden rounded-[4px] border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] sm:inline">
            {area}
          </span>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label={`${area} navigation`}>
          {nav.map((item) => {
            const isAreaRoot =
              item.href === "/candidate" ||
              item.href === "/org" ||
              item.href === "/admin";
            const active = isAreaRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-11 rounded-[4px] px-3 py-2.5 text-sm font-medium ${
                  active ? "bg-ink text-paper" : "text-ink hover:bg-mist/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className="ml-2 min-h-11 rounded-[4px] px-3 py-2.5 text-sm font-semibold text-mute hover:text-ink"
          >
            Log out
          </button>
        </nav>

        <button
          type="button"
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[4px] border-2 border-ink bg-paper-elevated md:hidden"
          aria-expanded={open}
          aria-controls="app-mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="app-mobile-nav"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : {
                    height: 0,
                    opacity: 0,
                    transition: {
                      duration: duration.fast * 0.75,
                      ease: ease.in,
                    },
                  }
            }
            transition={{ duration: duration.fast, ease: ease.out }}
            className="overflow-hidden border-t-2 border-ink md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-mute">
                {area}
              </p>
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="min-h-12 rounded-[4px] px-3 py-3 text-base font-medium"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                className="min-h-12 rounded-[4px] px-3 py-3 text-left text-base font-medium text-mute"
                onClick={async () => {
                  setOpen(false);
                  await onLogout();
                }}
              >
                Log out
              </button>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b-2 border-ink pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mute">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description ? <p className="mt-2 text-base text-mute">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
