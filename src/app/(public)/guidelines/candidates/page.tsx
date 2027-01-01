import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Candidate Guidelines",
  description: "How to build your profile, upload resumes and apply for jobs on Vacenco.",
};

export default function CandidateGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for Candidates"
      sections={[
        {
          title: "Provide Accurate Information",
          points: [
            "Keep your personal, educational and professional details accurate and updated.",
            "Do not submit fake information or documents.",
          ],
        },
        {
          title: "Upload a Professional Resume",
          points: [
            "Upload your latest and genuine resume.",
            "Ensure your contact details are correct and active.",
          ],
        },
        {
          title: "Apply for Relevant Jobs",
          points: [
            "Apply for positions matching your skills, qualifications and experience.",
            "Read the job description carefully before applying.",
          ],
        },
        {
          title: "Cooperate with Screening",
          points: [
            "Respond to VACENCO's screening calls and messages.",
            "Provide accurate information about your experience, salary expectations and notice period.",
          ],
        },
        {
          title: "Interview Process",
          points: [
            "If shortlisted, check your interview invitation and confirm your availability.",
            "Inform the employer if you need to reschedule or cannot attend.",
          ],
        },
        {
          title: "Stay Safe",
          points: [
            "Registration, job applications and shortlisting on VACENCO are free.",
            "Never pay anyone for a job or guaranteed selection.",
            "Never share your OTP, UPI PIN or passwords.",
          ],
        },
      ]}
      important="VACENCO does not guarantee interviews or employment. Final hiring decisions are made by the employer or recruitment agency."
    />
  );
}
