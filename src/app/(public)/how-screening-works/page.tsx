import type { Metadata } from "next";
import { Closing } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile } from "@/components/tile";
import dusk from "../../../../public/images/plant/dusk.jpg";

export const metadata: Metadata = {
  title: "How Screening Works",
  description:
    "How VACENCO screens candidates, from application to interview.",
};

const steps = [
  {
    title: "You Apply",
    body: ["Choose your resume and apply for a job."],
  },
  {
    title: "We Screen",
    body: [
      "Our AI-assisted screening and team review your profile. We may contact you for a screening call.",
    ],
  },
  {
    title: "We Share Your Profile",
    body: [
      "Suitable candidate profiles are shared with the employer or recruitment agency for review.",
    ],
  },
  {
    title: "Employer Shortlisting & Interview",
    body: [
      "Employers or recruitment agencies can shortlist candidates, add interview details and messages directly to their profiles, and contact them by phone.",
      "Candidates receive shortlist notifications and interview details through VACENCO. All shortlisting and interview updates are tracked on our platform.",
    ],
  },
];

export default function HowScreeningWorksPage() {
  return (
    <PublicPage>
      <PageMotion>
        <div className="page-copy">
          <h1 className="display page-title">How Screening Works</h1>
          <p className="page-lead mb-0!">
            From application to interview, VACENCO helps streamline industrial recruitment.
          </p>
        </div>

        <ol className="grid gap-(--gap)">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Tile>
                <div className="grid gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-4">
                  <h2 className="display tile-title">
                    {i + 1}. {step.title}
                  </h2>
                  <div className="max-w-[62ch] space-y-3 text-lg">
                    {step.body.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                </div>
              </Tile>
            </li>
          ))}
        </ol>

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
