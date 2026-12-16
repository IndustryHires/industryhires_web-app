import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Candidate Guidelines",
  description:
    "How candidates should build profiles, upload resumes, and apply on IndustryHires.",
};

export default function CandidateGuidelinesPage() {
  return (
    <GuidelinesPage
      eyebrow="Guidelines"
      title="Candidate Guidelines"
      intro="Follow these guidelines to keep your applications accurate, trusted, and ready for screening."
      sections={[
        {
          title: "Keep your profile truthful",
          points: [
            "Provide accurate experience, qualifications, skills, and notice period.",
            "Do not misrepresent employers, designations, or certifications.",
            "Update your profile when your role, location, or availability changes.",
          ],
        },
        {
          title: "Upload valid resumes",
          points: [
            "Use PDF, DOC, or DOCX files up to 5 MB, with up to 5 resumes in your vault.",
            "Upload only your own resume; files are validated before they can be used to apply.",
            "Avoid including sensitive identity numbers that are not needed for screening.",
          ],
        },
        {
          title: "Apply thoughtfully",
          points: [
            "Apply only to roles that match your experience and that you would accept if shortlisted.",
            "Review the consent wording before each application; you decide when your resume is shared.",
            "Respond promptly to screening and interview communication.",
          ],
        },
        {
          title: "Stay safe",
          points: [
            "IndustryHires never charges candidates to apply or to be shortlisted.",
            "Report any listing or message that asks for payment or personal banking details.",
          ],
        },
      ]}
    />
  );
}
