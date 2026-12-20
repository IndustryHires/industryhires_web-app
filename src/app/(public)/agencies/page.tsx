import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import column from "../../../../public/images/plant/column.jpg";
import dusk from "../../../../public/images/plant/dusk.jpg";
import plant from "../../../../public/images/plant/plant.jpg";

export const metadata: Metadata = {
  title: "For Recruitment Agencies",
  description:
    "Recruitment agencies: post plant jobs for your clients anywhere in the world, keep the client’s name private if you need to, and receive screened candidates.",
};

export default function AgenciesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Fill your clients’ plant jobs"
          lead="Post for the companies that have hired you. We screen everyone who applies and send you the shortlist."
          actions={[
            { label: "Register an agency", href: "/register?role=agency" },
            { label: "Rules for agencies", href: "/guidelines/agencies" },
          ]}
          photo={plant}
          alt="Columns and pipework at a chemical plant"
        />

        <section className="cells cells-3">
          <Tile tone="photo" className="cells-photo">
            <TilePhoto
              src={column}
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              position="30% 30%"
            />
          </Tile>
          <TextTile title="Keep the client’s name private" wide tone="black">
            You choose if job seekers see who the client is. We still need the name, so we can check
            the job.
          </TextTile>
          <TextTile title="Real jobs only" wide>
            For each job you confirm that the client has asked you to hire. Add a note about the
            agreement and we can approve it faster.
          </TextTile>
          <TextTile title="Verified agency">
            After we check your documents, every job you post shows that your agency is verified.
          </TextTile>
        </section>

        <Stages
          title="How to start"
          items={[
            {
              title: "Register",
              body: "Create your agency account and send us your registration documents.",
            },
            {
              title: "Post for a client",
              body: "Confirm the client’s agreement and choose if their name is shown.",
            },
            {
              title: "Receive the shortlist",
              body: "Open the people we send you, schedule interviews and record the result.",
            },
          ]}
        />

        <Closing
          title="Have a client hiring now?"
          photo={dusk}
          position="50% 60%"
          actions={[
            { label: "Register an agency", href: "/register?role=agency" },
            { label: "I hire for my own plant", href: "/companies" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
