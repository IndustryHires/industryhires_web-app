"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { ScreenedStamp } from "@/components/landing/screened-stamp";
import { distance, duration, ease, staggerDelay } from "@/lib/motion";

export function LandingHero() {
  const reduceMotion = useReducedMotion();

  const item = (index: number) =>
    reduceMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: duration.micro },
        }
      : {
          initial: { opacity: 0, y: distance.rise },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: duration.slow,
            ease: ease.out,
            delay: staggerDelay(index),
          },
        };

  return (
    <section className="relative isolate overflow-hidden border-b-2 border-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,color-mix(in_srgb,var(--signal)_14%,transparent),transparent_55%),linear-gradient(180deg,var(--paper)_0%,var(--paper-elevated)_100%)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-8 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="min-w-0">
          <motion.p
            className="font-display text-[clamp(2.75rem,12vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-ink"
            {...item(0)}
          >
            IndustryHires
          </motion.p>

          <motion.h1
            className="mt-6 max-w-xl font-display text-[clamp(1.5rem,4.2vw,2.35rem)] font-bold leading-tight tracking-tight text-ink"
            {...item(1)}
          >
            Industrial roles across Gujarat’s chemical belts — screened before they reach HR.
          </motion.h1>

          <motion.p
            className="mt-4 max-w-lg text-base leading-relaxed text-mute sm:text-lg"
            {...item(2)}
          >
            Built for plants in Ankleshwar, Panoli, Jhagadia and Dahej. Candidates apply once;
            our team reviews applications, then releases only the right ones to employers.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            {...item(3)}
          >
            <Button
              className="w-full sm:w-auto"
              onClick={() => {
                document
                  .getElementById("featured-openings")
                  ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
              }}
            >
              Browse open roles
              <ArrowRight size={18} weight="bold" aria-hidden />
            </Button>
            <Button variant="secondary" className="w-full sm:w-auto" asChild>
              <Link href="/employers">I&apos;m hiring</Link>
            </Button>
          </motion.div>
        </div>

        <motion.div
          className="relative mx-auto w-full max-w-[280px] justify-self-end lg:mx-0 lg:mb-2 lg:max-w-[320px]"
          {...item(4)}
          aria-hidden
        >
          <div className="absolute -left-6 top-8 hidden h-24 w-24 border-2 border-ink/20 sm:block" />
          <div className="relative rotate-[-8deg] text-trust">
            <ScreenedStamp className="h-auto w-full drop-shadow-[4px_4px_0_rgba(26,28,30,0.12)]" />
          </div>
          <p className="mt-4 rotate-[-8deg] text-center font-sans text-xs font-semibold uppercase tracking-[0.16em] text-mute lg:text-left">
            Admin-gated release
          </p>
        </motion.div>
      </div>

      <div className="relative border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="text-sm font-medium">
            Not another open job dump — every application is reviewed before an employer sees it.
          </p>
          <Link
            href="/how-screening-works"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-signal underline-offset-4 hover:underline"
          >
            How screening works
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
