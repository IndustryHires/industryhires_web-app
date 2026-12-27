import type { Metadata } from "next";
import { Closing, Opening, Stages, TextTile } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import lab from "../../../../public/images/plant/lab.jpg";
import night from "../../../../public/images/plant/night.jpg";
import worker from "../../../../public/images/plant/worker.jpg";

export const metadata: Metadata = {
  title: "For Candidates",
  description:
    "Create one profile, add your resume and apply to checked plant jobs around the world. Your resume is shared only if you are shortlisted.",
};

export default function CandidatesPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Find plant work. Keep your resume private."
          lead="Make one profile, apply to checked jobs, and see where every application stands."
          actions={[
            { label: "Create a profile", href: "/register?role=candidate" },
            { label: "Find jobs", href: "/jobs" },
          ]}
          photo={worker}
          alt="A plant worker in a safety vest checks a valve on a pipe line"
          position="40% 50%"
        />

        <section className="cells cells-3">
          <TextTile title="You agree every time" wide>
            We ask you before each application. An employer sees your resume and phone number only
            if we shortlist you for that job.
          </TextTile>
          <TextTile title="It costs you nothing" tone="black">
            Vacenco never charges you to apply or to be shortlisted. If anyone asks for money,
            tell us.
          </TextTile>
          <TextTile title="Up to five resumes">
            Keep a different resume for each kind of job. PDF, DOC or DOCX, up to 5 MB.
          </TextTile>
          <TextTile title="Always know what is happening">
            Your dashboard shows screening, shortlist, interview date and result.
          </TextTile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto src={lab} alt="" sizes="(min-width: 1024px) 33vw, 100vw" />
          </Tile>
        </section>

        <Stages
          title="Start in three steps"
          items={[
            {
              title: "Create an account",
              body: "Use your email and phone number. Then confirm your email address.",
            },
            {
              title: "Add your work",
              body: "Tell us your experience, skills and the estates you prefer. Upload a resume.",
            },
            {
              title: "Apply",
              body: "Choose a job and a resume. We review your application and tell you the result.",
            },
          ]}
        />

        <Closing
          title="Ready for your next plant?"
          photo={night}
          position="40% 50%"
          actions={[
            { label: "Create a profile", href: "/register?role=candidate" },
            { label: "Rules for candidates", href: "/guidelines/candidates" },
          ]}
        />
      </PageMotion>
    </PublicPage>
  );
}
