import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import night from "../../../../public/images/plant/night.jpg";
import plant from "../../../../public/images/plant/plant.jpg";
import tower from "../../../../public/images/plant/tower.jpg";

export const metadata: Metadata = {
  title: "For Companies",
  description:
    "Plants and factories anywhere in the world: register your company, publish jobs we have reviewed, and interview only the people we have already screened.",
};

export default function CompaniesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Hire for your plant without the pile of CVs"
          lead="Post a job. We screen everyone who applies and send you only the people who fit."
          actions={[
            { label: "Register a company", href: "/register?role=company" },
            { label: "Rules for employers", href: "/guidelines/employers" },
          ]}
          photo={night}
          alt="A process plant lit up at night"
          position="40% 50%"
        />

        <section className="cells cells-3">
          <TextTile title="Checked once">
            Upload a GST certificate, factory registration or company letterhead. After we approve
            it, every job you post shows that you are verified.
          </TextTile>
          <TextTile title="Bring your team" tone="black">
            Invite colleagues as owner, admin or recruiter. Everyone works from the same list of
            jobs and candidates.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto
              src={tower}
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              position="50% 35%"
            />
          </Tile>
          <TextTile title="What you get for each person" wide>
            Their full profile, phone number, resume, expected pay, notice period, and a short
            summary from our screening call.
          </TextTile>
          <TextTile title="Interviews in one place">
            Set the date and place. The candidate is told straight away. Then record the result.
          </TextTile>
        </section>

        <Stages
          title="From sign-up to hire"
          items={[
            {
              title: "Verify your company",
              body: "Fill in your company profile and send us one document.",
            },
            {
              title: "Post the job",
              body: "Add the work, skills, experience and shift. We read it before it goes live.",
            },
            {
              title: "Meet the shortlist",
              body: "Open the people we send you, schedule interviews and record who joins.",
            },
          ]}
        />

        <Closing
          title="Tell us who you need"
          photo={plant}
          position="50% 40%"
          actions={[
            { label: "Register a company", href: "/register?role=company" },
            { label: "I run an agency", href: "/agencies" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
