import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import crew from "../../../../public/images/plant/crew.jpg";
import dusk from "../../../../public/images/plant/dusk.jpg";
import lab from "../../../../public/images/plant/lab.jpg";
import machine from "../../../../public/images/plant/machine.jpg";
import works from "../../../../public/images/plant/works.jpg";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "VACENCO is an industrial recruitment platform connecting companies, recruitment agencies and job seekers across India's industrial sector.",
};

const third = "(min-width: 1024px) 33vw, 100vw";

export default function AboutPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="About VACENCO"
          lead={
            <>
              <strong className="block">Connecting Industrial Talent Across India.</strong>
              <span className="mt-4 block">
                VACENCO is an industrial recruitment platform focused on connecting companies,
                recruitment agencies and job seekers across India&apos;s industrial sector.
              </span>
              <span className="mt-4 block">
                We combine AI-assisted resume screening with human review to help employers find
                suitable candidates and help job seekers connect with relevant opportunities.
              </span>
            </>
          }
          photo={works}
          alt="Columns, drums and pipework at a process plant"
        />

        <section className="cells cells-3">
          <TextTile title="Focused on Industrial Jobs" tone="black">
            We specialise in recruitment across chemical, pharmaceutical, specialty chemical,
            manufacturing and other industrial sectors.
          </TextTile>
          <TextTile title="Verified Employers & Recruitment Agencies">
            Companies and recruitment agencies submit their required documents for account
            verification before accessing job posting facilities.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={machine} alt="" sizes={third} />
          </Tile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={lab} alt="" sizes={third} />
          </Tile>
          <Tile wide>
            <h2 className="display tile-title">Our Screening Approach</h2>
            <div className="mt-auto max-w-[62ch] space-y-4 pt-6 text-lg">
              <p>
                We review candidate applications against job requirements using AI-assisted
                screening and human review. Suitable candidates may also be contacted for phone
                screening.
              </p>
              <p>
                Along with screened candidate profiles and resumes, we provide a detailed Screening
                Assessment Report covering relevant skills, experience, salary expectations, notice
                period and other job-related parameters to help employers make informed hiring
                decisions.
              </p>
            </div>
          </Tile>
        </section>

        <Stages
          title="How We Work"
          items={[
            {
              title: "1. Verify Employers",
              body: "We verify company and recruitment agency accounts through submitted documents.",
            },
            {
              title: "2. Screen Candidates",
              body: "We review applications based on job requirements, experience, skills and other relevant details.",
            },
            {
              title: "3. Connect the Right People",
              body: "Suitable candidate profiles, resumes and Screening Assessment Reports are shared with relevant employers or recruitment agencies for further consideration, with candidate consent.",
            },
          ]}
        />

        <section className="cells cells-3">
          <TextTile title="Our Mission" wide>
            To make industrial recruitment more focused, efficient and accessible by connecting the
            right talent with the right opportunities.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={crew} alt="" sizes={third} position="50% 35%" />
          </Tile>
        </section>

        <Closing
          title="Looking for Work or Hiring Talent?"
          lead="Explore industrial opportunities or connect with suitable candidates through VACENCO."
          photo={dusk}
          position="50% 60%"
          actions={[
            { label: "Find Jobs", href: "/jobs" },
            { label: "For Employers", href: "/employers" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
