import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile } from "@/components/tile";
import dusk from "../../../../public/images/plant/dusk.jpg";

export const metadata: Metadata = {
  title: "How Screening Works",
  description:
    "What the job seeker, Vacenco and the employer each see, from the day you apply to the day you join.",
};

const steps = [
  {
    title: "You apply",
    candidate:
      "You choose a resume and agree to how we use it. You get a confirmation straight away.",
    us: "Your application joins our list, with the resume and profile you had on that day.",
    employer: "Nothing. They cannot see that you applied.",
  },
  {
    title: "We screen",
    candidate: "Your application shows “Under screening”. We may call you.",
    us: "We read your resume and check your plant experience, expected pay, notice period and interest.",
    employer: "Still nothing.",
  },
  {
    title: "We send the shortlist",
    candidate: "We tell you when you are shortlisted and when your profile goes to the employer.",
    us: "We send your application to that one employer and keep a record of it.",
    employer:
      "Your profile, phone number, resume and our short summary. Our private notes stay with us.",
  },
  {
    title: "Interview and result",
    candidate: "You see the interview date, the place or link, and the final result.",
    us: "We keep the full history, so questions can always be answered.",
    employer: "They schedule interviews and record if you were selected and if you joined.",
  },
];

export default function HowScreeningWorksPage() {
  return (
    <PublicPage>
      <PageMotion>
        <div className="page-copy">
          <h1 className="display page-title max-w-[17ch]">
            Every step between applying and joining
          </h1>
          <p className="page-lead mb-0!">
            Who does what, and who can see your details at each point.
          </p>
        </div>

        <ol className="grid gap-(--gap)">
          {steps.map((step) => (
            <li key={step.title}>
              <Tile>
                <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1fr))] lg:py-4">
                  <h2 className="display tile-title">{step.title}</h2>
                  {(
                    [
                      ["What you see", step.candidate],
                      ["What we do", step.us],
                      ["What the employer sees", step.employer],
                    ] as const
                  ).map(([label, text]) => (
                    <div key={label}>
                      <h3 className="text-lg font-bold">{label}</h3>
                      <p className="mt-1 max-w-[40ch] text-lg">{text}</p>
                    </div>
                  ))}
                </div>
              </Tile>
            </li>
          ))}
        </ol>

        <section className="cells">
          <Tile tone="black" className="tile-steps">
            <h2 className="display tile-title">We write it all down</h2>
            <p className="mt-3 max-w-[60ch] text-lg">
              We keep the time of every consent, every shortlist we send and every resume download.
              Read our{" "}
              <Link href="/privacy" className="font-bold underline underline-offset-4">
                privacy policy
              </Link>
              .
            </p>
          </Tile>
        </section>

        <Closing
          title="See the open jobs"
          photo={dusk}
          position="50% 60%"
          actions={[
            { label: "Find jobs", href: "/jobs" },
            { label: "I want to hire", href: "/employers" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
