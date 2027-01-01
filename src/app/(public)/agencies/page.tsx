import type { Metadata } from "next";
import { Closing, Features, Opening, Stages } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import column from "../../../../public/images/plant/column.jpg";
import dusk from "../../../../public/images/plant/dusk.jpg";
import ladder from "../../../../public/images/plant/ladder.jpg";
import plant from "../../../../public/images/plant/plant.jpg";

export const metadata: Metadata = {
  title: "For Recruitment Agencies",
  description:
    "Manage industrial recruitment requirements for multiple client companies through one VACENCO agency account and receive screened candidate profiles.",
};

const register = [{ label: "Register Your Recruitment Agency", href: "/register?role=agency" }];

export default function AgenciesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Find the Right Talent for Your Clients."
          lead="Manage industrial recruitment requirements for multiple client companies through one VACENCO agency account. Receive screened candidate profiles and connect suitable candidates with your clients."
          actions={register}
          photo={plant}
          alt="Columns and pipework at a chemical plant"
        />

        <Features
          title="Built for Recruitment Agencies"
          photo={column}
          position="30% 30%"
          items={[
            {
              title: "Build & Manage Your Candidate Database",
              body: "Invite your existing candidates to VACENCO through a unique agency link. Once registered, candidates are automatically added to your agency's database, allowing you to manage their profiles and resumes in one place, with their consent.",
            },
            {
              title: "Manage Multiple Client Vacancies",
              body: "Manage job requirements for different client companies through one agency account.",
            },
            {
              title: "Client Confidentiality",
              body: "Choose whether the client company's identity is visible to candidates when posting a job, wherever confidentiality is required.",
            },
            {
              title: "AI-Assisted Candidate Screening",
              body: "Receive suitable candidate profiles reviewed through AI-assisted screening and our team's phone screening with a screening assessment report.",
            },
            {
              title: "Relevant Candidate Profiles",
              body: "Review candidate resumes, experience, skills, salary expectations, notice period and other relevant screening details.",
            },
            {
              title: "Shortlist & Interview Invitations",
              body: "Select suitable candidates, add interview dates, times, venues or online meeting links, and send messages directly through candidate profiles.",
            },
            {
              title: "Direct Candidate Contact",
              body: "Access candidate contact details and contact shortlisted candidates by phone.",
            },
          ]}
        />

        <Stages
          title="How It Works"
          items={[
            {
              title: "Register Your Agency",
              body: "Create your agency account and submit the required official agency documents for verification and registration approval.",
            },
            {
              title: "Add Client Recruitment Requirements",
              body: "Post vacancies for different client companies. Provide accurate job details and confirm that your agency is authorised to recruit for the client.",
            },
            {
              title: "Choose Client Visibility",
              body: "Select whether the client company's name should be visible to candidates or kept confidential.",
            },
            {
              title: "Receive Screened Candidate Profiles",
              body: "VACENCO reviews applications and shares suitable candidate profiles and resumes with relevant screening details.",
            },
            {
              title: "Shortlist & Invite Candidates",
              body: "Select candidates for interviews, add interview details or messages, and contact candidates directly.",
            },
          ]}
        />

        <section className="cells cells-3">
          <Tile wide>
            <h2 className="display tile-title">One Agency Account. Multiple Clients.</h2>
            <ul className="ticks mb-0!">
              <li>Manage vacancies for multiple client companies.</li>
              <li>Keep client recruitment requirements organised.</li>
              <li>Maintain client confidentiality where required.</li>
              <li>Receive screened candidate profiles for relevant vacancies.</li>
              <li>Shortlist candidates and send interview invitations.</li>
            </ul>
          </Tile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={ladder} alt="" sizes="(min-width: 1024px) 33vw, 100vw" />
          </Tile>
        </section>

        <Closing
          title="Make Industrial Recruitment More Efficient."
          lead="Connect with suitable industrial candidates through VACENCO."
          photo={dusk}
          position="50% 60%"
          actions={register}
        />
      </PageMotion>
    </PublicPage>
  );
}
