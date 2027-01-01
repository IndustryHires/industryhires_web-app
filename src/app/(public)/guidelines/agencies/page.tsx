import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Rules for Recruitment Agencies",
  description:
    "Rules for recruitment agencies on VACENCO: authorised vacancies, client confidentiality and candidate information.",
};

export default function AgencyGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for Recruitment Agencies"
      intro="For recruitment agencies posting industrial job vacancies on behalf of client companies."
      sections={[
        {
          title: "Verify Your Agency",
          points: [
            "Submit valid agency registration documents during registration.",
            "Keep agency contact details and authorised team information updated.",
          ],
        },
        {
          title: "Post Authorised Job Vacancies",
          points: [
            "Post jobs only with an active hiring mandate from the client company.",
            "Provide accurate job requirements and client details to VACENCO.",
            "Do not post fake vacancies or collect resumes without genuine hiring requirements.",
          ],
        },
        {
          title: "Maintain Client Confidentiality",
          points: [
            "You may hide the client's name from candidates when required.",
            "VACENCO Admin must have access to the actual client details.",
            "Do not disclose confidential client information without permission.",
          ],
        },
        {
          title: "Protect Candidate Information",
          points: [
            "Use candidate profiles and resumes only for the relevant job.",
            "Do not sell or share candidate information with unauthorised parties.",
            "Treat candidates professionally and fairly.",
          ],
        },
        {
          title: "Never Charge Candidates",
          points: [
            "Do not charge candidates for registration, applications, shortlisting or placement.",
            "Candidate registration, job applications and shortlisting on VACENCO are free.",
          ],
        },
      ]}
    />
  );
}
