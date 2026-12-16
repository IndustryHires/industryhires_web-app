import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export type GuidelinesPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Array<{ title: string; points: string[] }>;
};

/** Legal-style guidelines layout matching the privacy and terms pages. */
export function GuidelinesPage({ eyebrow, title, intro, sections }: GuidelinesPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-accent">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-text">{title}</h1>
        <p className="mt-3 text-sm text-muted-fg">{intro}</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary shadow-card sm:p-8">
          {sections.map((section, i) => (
            <section key={section.title}>
              <h2 className="font-display text-lg font-bold text-text">
                {i + 1}. {section.title}
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          ))}

          <p className="border-t border-border pt-5 text-xs text-muted-fg">
            These guidelines complement our{" "}
            <Link href="/terms" className="font-medium text-accent underline underline-offset-2">
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-accent underline underline-offset-2">
              Privacy
            </Link>{" "}
            policy. Questions? <Link href="/contact" className="font-medium text-accent underline underline-offset-2">Contact us</Link>.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
