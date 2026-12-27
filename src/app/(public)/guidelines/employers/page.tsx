import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Employer Guidelines",
  description:
    "Rules for companies on Vacenco: verification, honest job posts and how to handle candidate details.",
};

export default function EmployerGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for employers"
      intro="For plants and companies that post jobs and receive screened candidates."
      sections={[
        {
          title: "Get verified first",
          points: [
            "Send us a valid GST certificate, factory registration or company letterhead.",
            "Keep your company details and team list up to date.",
            "You can submit jobs for review only after your company is verified.",
          ],
        },
        {
          title: "Post honest jobs",
          points: [
            "Describe the real work, place, experience, shift and type of job.",
            "Show the pay only if it is correct. Do not post jobs you are not hiring for.",
            "Do not include discriminatory requirements, except where the law allows it and you explain why.",
            "Close or pause jobs that are filled or on hold.",
          ],
        },
        {
          title: "Protect candidate details",
          points: [
            "Use contact details and resumes only to evaluate and interview people for the job they were sent for.",
            "Do not sell, share or pass on candidate data to others.",
            "Record interviews and results, so candidates see the correct status.",
          ],
        },
        {
          title: "Never charge candidates",
          points: [
            "Do not ask candidates for fees, deposits or payments at any stage.",
            "If you break this rule, we may remove your jobs or suspend your account.",
          ],
        },
      ]}
    />
  );
}
