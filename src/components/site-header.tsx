"use client";

import Link from "next/link";
import { List, X } from "@phosphor-icons/react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { duration, ease } from "@/lib/motion";

const links = [
  { href: "/jobs", label: "Open roles" },
  { href: "/employers", label: "For employers" },
  { href: "/register", label: "Sign up" },
  { href: "/login", label: "Log in" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <header className="relative z-40 border-b-2 border-ink bg-paper/90 backdrop-blur-[2px]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl"
        >
          IndustryHires
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-12 rounded-[4px] px-3 py-3 text-sm font-medium text-ink/90 hover:bg-mist/70"
            >
              {link.label}
            </Link>
          ))}
          <Button className="ml-2" asChild>
            <Link href="/jobs">Browse roles</Link>
          </Button>
        </nav>

        <button
          type="button"
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[4px] border-2 border-ink bg-paper-elevated md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { height: 0, opacity: 0, transition: { duration: duration.fast * 0.75, ease: ease.in } }
            }
            transition={{ duration: duration.fast, ease: ease.out }}
            className="overflow-hidden border-t-2 border-ink md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="min-h-12 rounded-[4px] px-3 py-3 text-base font-medium"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Button className="mt-2 w-full" asChild>
                <Link href="/jobs" onClick={() => setOpen(false)}>
                  Browse roles
                </Link>
              </Button>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
