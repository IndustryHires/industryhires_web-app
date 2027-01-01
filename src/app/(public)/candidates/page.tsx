import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import lab from "../../../../public/images/plant/lab.jpg";
import ladder from "../../../../public/images/plant/ladder.jpg";
import night from "../../../../public/images/plant/night.jpg";

export const metadata: Metadata = {
  title: "For Candidates",
  description:
    "Apply for industrial jobs. Our team reviews your profile and connects suitable candidates with verified employers and recruitment agencies.",
};

export default function CandidatesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Get Screened. Get Connected."
          lead="Apply for industrial jobs. Our team reviews your profile and connects suitable candidates with verified employers and recruitment agencies."
          actions={[
            { label: "Create Your Profile", href: "/register?role=candidate" },
            { label: "Find jobs", href: "/jobs" },
          ]}
          photo={ladder}
          alt="A plant worker in a helmet, ear protection and full protective suit climbs a ladder"
          position="40% 30%"
        />

        <section className="cells cells-3">
          <TextTile title="Your Profile, Your Consent" wide>
            By applying for a job, you agree to VACENCO screening your profile and sharing suitable
            applications with the relevant employer or recruitment agency.
          </TextTile>
          <TextTile title="Always Free for Candidates" tone="black">
            Create your profile, apply for jobs and get screened at no cost. VACENCO never charges
            candidates for job applications or shortlisting.
          </TextTile>
          <TextTile title="Keep Your Resumes Ready">
            Upload up to 3 resumes for different job roles. Supported formats: PDF, DOC and DOCX.
            Maximum file size: 5 MB per resume. Select the relevant resume when applying for a job.
            Only the selected resume is shared with the relevant employer or recruitment agency.
          </TextTile>
          <TextTile title="Track Your Application">
            Follow your application status, screening updates, interview invitations and hiring
            progress through your VACENCO dashboard.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={lab} alt="" sizes="(min-width: 1024px) 33vw, 100vw" />
          </Tile>
        </section>

        <Stages
          title="Start in Three Steps"
          items={[
            {
              title: "Step 1 – Create Your Profile",
              body: "Register with your email and mobile number.",
            },
            {
              title: "Step 2 – Add Your Experience",
              body: "Enter your skills, work experience, job preferences and upload your resume.",
            },
            {
              title: "Step 3 – Apply & Get Screened",
              body: "Apply for a job. Our team reviews your profile and may contact you for a screening call.",
            },
          ]}
        />

        <Closing
          title="Your Next Industrial Opportunity Starts Here."
          lead="Create your free profile and explore industrial career opportunities across India."
          photo={night}
          position="40% 50%"
          actions={[{ label: "Create Your Profile", href: "/register?role=candidate" }]}
        />
      </PageMotion>
    </PublicPage>
  );
}
