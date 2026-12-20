import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Opening, Stages } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import pipes from "../../../../public/images/plant/pipes.jpg";
import plant from "../../../../public/images/plant/plant.jpg";
import stack from "../../../../public/images/plant/stack.jpg";

export const metadata: Metadata = {
  title: "For Employers & Agencies",
  description:
    "Hire for chemical and manufacturing plants, wherever they are. We screen every applicant and send you only the shortlist.",
};

export default function EmployersPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Receive screened shortlists, not hundreds of irrelevant CVs."
          lead="We speak to the people who apply, check their plant experience, and send you the ones who fit."
          actions={[
            { label: "Register a company", href: "/register?role=company" },
            { label: "Register an agency", href: "/register?role=agency" },
          ]}
          photo={plant}
          alt="Columns and pipework at a chemical plant"
        />

        <section className="cells cells-3">
          <Tile>
            <h2 className="display tile-title">You hire for your own plant</h2>
            <ul className="ticks">
              <li>Your jobs show that your company is verified</li>
              <li>Invite colleagues as owner, admin or recruiter</li>
              <li>Open resumes, schedule interviews and record results</li>
            </ul>
            <Link href="/companies" className="text-link">
              More for companies
            </Link>
          </Tile>
          <Tile tone="black">
            <h2 className="display tile-title">You hire for clients</h2>
            <ul className="ticks">
              <li>Post jobs for the companies that asked you to hire</li>
              <li>Show the client’s name or keep it private</li>
              <li>The shortlist comes to your agency, not to the client</li>
            </ul>
            <Link href="/agencies" className="text-link">
              More for agencies
            </Link>
          </Tile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto
              src={stack}
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              position="50% 30%"
            />
          </Tile>
        </section>

        <Stages
          title="How it works"
          items={[
            {
              title: "Get verified",
              body: "Send one document: GST certificate, factory registration or company letterhead. You do this once.",
            },
            {
              title: "Post a job",
              body: "Add skills, experience, shift and pay. You can hide the pay. We review the job before it goes live.",
            },
            {
              title: "Interview",
              body: "Open the people we send you, schedule interviews, and record who was selected and who joined.",
            },
          ]}
        />

        <Closing
          title="Post your first job"
          photo={pipes}
          position="50% 25%"
          actions={[
            { label: "Register a company", href: "/register?role=company" },
            { label: "Register an agency", href: "/register?role=agency" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
