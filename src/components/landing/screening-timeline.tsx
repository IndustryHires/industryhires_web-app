import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ScreeningProcessDiagram } from "@/components/landing/diagrams";

const gates = [
  {
    num: "01",
    title: "Explicit consent & clean resume",
    description:
      "Candidates attach a READY resume snapshot and record v1.0 sharing consent before submitting an application to any published opening.",
    meta: "Candidate Control",
  },
  {
    num: "02",
    title: "Structured operations review",
    description:
      "No profile reaches an employer without IndustryHires operations review. Our desk evaluates plant experience, notice period, and compensation alignment with private notes isolated from employers.",
    meta: "Admin Operations Gate",
  },
  {
    num: "03",
    title: "Released-only employer desk",
    description:
      "Verified companies and mandated agencies cannot view unreleased applications. Only explicitly released shortlists unlock resume downloads and interview scheduling.",
    meta: "API-Enforced 404 Isolation",
  },
];

export function ScreeningTimeline() {
  return (
    <section className="border-y border-border bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
              How Screening Works
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
              Three controlled gates between application and employer desk.
            </h2>
          </div>
          <Link
            href="/how-screening-works"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-accent-hover"
          >
            Read full process
            <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        {/* Custom Architectural Blueprint SVG */}
        <div className="mt-8">
          <ScreeningProcessDiagram />
        </div>

        {/* Hairline-Ruled 3-Col Typographic Specification Strip (No repetitive SaaS cards) */}
        <div className="mt-8 grid divide-y divide-border border-t border-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {gates.map((gate) => (
            <article
              key={gate.num}
              className="py-6 first:pt-6 md:px-6 md:py-6 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-xs font-medium text-accent">
                  GATE {gate.num}
                </span>
                <span className="text-[11px] font-medium text-muted-fg">
                  {gate.meta}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-text">
                {gate.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {gate.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
