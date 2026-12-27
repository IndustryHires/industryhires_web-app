import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Candidate Guidelines",
  description: "How to build your profile, upload resumes and apply for jobs on Vacenco.",
};

export default function CandidateGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for candidates"
      intro="Follow these and we can review your applications faster."
      sections={[
        {
          title: "Tell the truth in your profile",
          points: [
            "Give your real experience, qualifications, skills and notice period.",
            "Do not make up employers, job titles or certificates.",
            "Update your profile when your job, city or availability changes.",
          ],
        },
        {
          title: "Upload good resumes",
          points: [
            "Use PDF, DOC or DOCX files up to 5 MB. You can keep up to 5 resumes.",
            "Upload only your own resume. We check each file before you can apply with it.",
            "Leave out identity numbers that we do not need for screening.",
          ],
        },
        {
          title: "Apply with care",
          points: [
            "Apply for jobs that match your experience and that you would accept.",
            "Read the consent text before each application. You decide when your resume is shared.",
            "Answer screening and interview messages quickly.",
          ],
        },
        {
          title: "Stay safe",
          points: [
            "Vacenco never charges candidates to apply or to be shortlisted.",
            "Tell us about any job or message that asks for money or bank details.",
          ],
        },
      ]}
    />
  );
}
