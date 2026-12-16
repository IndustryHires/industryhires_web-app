import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

type Cta = { label: string; href: string; variant?: "primary" | "secondary" };

export type InfoPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  ctas?: Cta[];
  highlights: Array<{ icon: ReactNode; title: string; body: string }>;
  stepsTitle?: string;
  steps?: Array<{ title: string; body: string }>;
  closing?: { title: string; ctas: Cta[] };
};

function CtaButtons({ ctas }: { ctas: Cta[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {ctas.map((cta, i) => (
        <Button
          key={cta.href}
          asChild
          size="lg"
          variant={cta.variant ?? (i === 0 ? "primary" : "secondary")}
        >
          <Link href={cta.href}>
            {cta.label}
            {i === 0 && <ArrowRight size={15} weight="bold" aria-hidden="true" />}
          </Link>
        </Button>
      ))}
    </div>
  );
}

/** Shared layout for public marketing/info pages (about, candidates, companies, agencies). */
export function InfoPage({
  eyebrow,
  title,
  intro,
  ctas,
  highlights,
  stepsTitle,
  steps,
  closing,
}: InfoPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <section className="border-b border-border bg-surface py-14 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
                {eyebrow}
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.08] text-text sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
                {intro}
              </p>
              {ctas && ctas.length > 0 && (
                <div className="mt-7">
                  <CtaButtons ctas={ctas} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="grid gap-5 md:grid-cols-3">
              {highlights.map((item) => (
                <article
                  key={item.title}
                  className="rounded-xl border border-border bg-surface p-6 shadow-card"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    {item.icon}
                  </div>
                  <h2 className="mt-4 font-display text-xl text-text">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {steps && steps.length > 0 && (
          <section className="border-y border-border-strong/50 bg-subtle py-14 lg:py-16">
            <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-3xl leading-[1.12] text-text">
                {stepsTitle ?? "How it works"}
              </h2>
              <ol className="mt-8 grid gap-5 md:grid-cols-3">
                {steps.map((step, i) => (
                  <li
                    key={step.title}
                    className="rounded-xl border border-border bg-surface p-6 shadow-card"
                  >
                    <span className="font-mono-code text-xs font-semibold text-accent">
                      STEP {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {step.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {closing && (
          <section className="bg-surface py-14 lg:py-16">
            <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
              <h2 className="max-w-2xl font-display text-3xl leading-[1.12] text-text sm:text-4xl">
                {closing.title}
              </h2>
              <CtaButtons ctas={closing.ctas} />
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
