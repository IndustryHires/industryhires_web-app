import type { Metadata } from "next";
import { Closing, Features, Opening, Stages } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile } from "@/components/tile";
import night from "../../../../public/images/plant/night.jpg";
import plant from "../../../../public/images/plant/plant.jpg";
import tower from "../../../../public/images/plant/tower.jpg";

export const metadata: Metadata = {
  title: "For Companies",
  description:
    "Manage industrial hiring for a single plant or multiple locations through one VACENCO company account, with screened candidates.",
};

const register = [{ label: "Register Your Company", href: "/register?role=company" }];

export default function CompaniesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="One Company. Multiple Locations. One Hiring Platform."
          lead="Manage your industrial hiring requirements through one centralised company account. Whether you operate a single plant or multiple locations, VACENCO helps you connect with screened industrial candidates."
          actions={register}
          photo={night}
          alt="A process plant lit up at night"
          position="40% 50%"
        />

        <Features
          title="Built for Industrial Companies"
          wide
          photo={tower}
          position="50% 35%"
          items={[
            {
              title: "Single or Multiple Locations",
              body: "Manage one plant or multiple plant locations under a single company account.",
            },
            {
              title: "Centralised Company Account",
              body: "One Main Admin account to manage all company locations, jobs and HR users.",
            },
            {
              title: "Location-Wise HR Access",
              body: "Add HR team members and assign access to their respective plant locations.",
            },
            {
              title: "AI-Assisted Candidate Screening",
              body: "Receive suitable candidate profiles reviewed through AI-assisted screening and our team's phone screening with a screening assessment report.",
            },
            {
              title: "Shortlist & Interview Invitations",
              body: "Select candidates for interviews, add interview dates, times, venues or online meeting links, and send messages directly through their profiles.",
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
              title: "Register Your Company",
              body: "Create your company account and submit the required official documents for verification and registration approval.",
            },
            {
              title: "Add Plant Locations & HR Users",
              body: "Add one or multiple plant locations. Invite HR users and assign location-specific access.",
            },
            {
              title: "Post Industrial Jobs",
              body: "Create job posts with department, experience, skills, salary, location and other requirements.",
            },
            {
              title: "Receive Screened Candidate Profiles",
              body: "VACENCO reviews applications and shares suitable candidate profiles and resumes with relevant screening details.",
            },
            {
              title: "Shortlist & Invite Candidates",
              body: "Shortlist suitable candidates, add interview details or messages, and contact them directly.",
            },
          ]}
        />

        <section className="cells cells-3 features">
          <Tile tone="black">
            <h2 className="display tile-title">Flexible Company Account Structure</h2>
          </Tile>
          <Tile>
            <h3 className="display text-3xl">For Single-Location Companies</h3>
            <ul className="ticks mb-0!">
              <li>One company account.</li>
              <li>One plant location.</li>
              <li>Manage jobs and candidate profiles for that location.</li>
            </ul>
          </Tile>
          <Tile>
            <h3 className="display text-3xl">For Multiple-Location Companies</h3>
            <ul className="ticks mb-0!">
              <li>One centralised company account.</li>
              <li>Add multiple plant locations.</li>
              <li>Invite separate HR users for each location.</li>
              <li>HR users access only their assigned locations.</li>
              <li>Main Admin can manage all locations.</li>
            </ul>
          </Tile>
        </section>

        <Closing
          title="Find the Right Industrial Talent."
          lead="Start hiring through VACENCO."
          photo={plant}
          position="50% 40%"
          actions={register}
        />
      </PageMotion>
    </PublicPage>
  );
}
