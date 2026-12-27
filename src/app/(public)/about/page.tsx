import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import dusk from "../../../../public/images/plant/dusk.jpg";
import machine from "../../../../public/images/plant/machine.jpg";
import works from "../../../../public/images/plant/works.jpg";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Vacenco connects plant workers, engineers and chemists with checked companies and recruitment agencies around the world.",
};

export default function AboutPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="We do one thing: plant jobs"
          lead="We check the employers and we screen the people. Both sides save time, and nobody’s resume gets passed around."
          actions={[
            { label: "Find jobs", href: "/jobs" },
            { label: "Contact us", href: "/contact" },
          ]}
          photo={works}
          alt="Columns, drums and pipework at a process plant"
        />

        <section className="cells cells-3">
          <TextTile title="Plants worldwide" tone="black">
            Chemical, pharma, specialty and manufacturing jobs, wherever the plant is.
          </TextTile>
          <TextTile title="Employers are checked">
            Every company and agency sends us its documents before it can post. We also read every
            job before it goes live.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={machine} alt="" sizes="(min-width: 1024px) 33vw, 100vw" />
          </Tile>
        </section>

        <Stages
          title="How we work"
          items={[
            {
              title: "Check the employer",
              body: "We look at the company’s documents before it can publish anything.",
            },
            {
              title: "Screen the person",
              body: "We compare each application with what the job needs, and ask if the person is still interested.",
            },
            {
              title: "Share the shortlist",
              body: "Only shortlisted people are sent to the employer. We keep a record every time.",
            },
          ]}
        />

        <Closing
          title="Looking for work, or for people?"
          photo={dusk}
          position="50% 60%"
          actions={[
            { label: "Register", href: "/register" },
            { label: "How screening works", href: "/how-screening-works" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
