import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Rules for Companies",
  description:
    "Rules for companies on VACENCO: verification, genuine job vacancies and protecting candidate information.",
};

export default function CompanyGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for Companies"
      intro="For companies posting industrial job vacancies and hiring through VACENCO."
      sections={[
        {
          title: "Verify Your Company",
          points: [
            "Submit valid company registration documents during registration.",
            "Keep company details and authorised user information updated.",
          ],
        },
        {
          title: "Post Genuine Job Vacancies",
          points: [
            "Provide accurate job descriptions, salary, location and experience requirements.",
            "Do not post fake, misleading or discriminatory vacancies.",
            "Update or close jobs when positions are filled or put on hold.",
          ],
        },
        {
          title: "Protect Candidate Information",
          points: [
            "Use candidate profiles and resumes only for the relevant recruitment purpose.",
            "Do not sell, misuse or share candidate information with unauthorised parties.",
            "Keep internal notes confidential.",
          ],
        },
        {
          title: "Follow Fair Recruitment Practices",
          points: [
            "Shortlist candidates based on relevant qualifications and experience.",
            "Provide accurate interview dates, times and venue or online meeting details.",
            "Treat all candidates professionally and respectfully.",
          ],
        },
        {
          title: "Never Charge Candidates",
          points: [
            "Do not ask candidates for registration fees, deposits or recruitment payments.",
            "Candidate registration, job applications and shortlisting on VACENCO are free.",
          ],
        },
      ]}
    />
  );
}
