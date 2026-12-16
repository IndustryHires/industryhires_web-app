import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Employer Guidelines",
  description:
    "Requirements for companies publishing roles, handling released candidates, and hiring on IndustryHires.",
};

export default function EmployerGuidelinesPage() {
  return (
    <GuidelinesPage
      eyebrow="Guidelines"
      title="Employer Guidelines"
      intro="Standards for plants and companies that publish roles and receive screened candidates."
      sections={[
        {
          title: "Complete verification first",
          points: [
            "Submit a valid GST certificate, factory registration, or company letterhead for admin review.",
            "Keep organization details and team members current.",
            "Roles can be submitted for moderation only after your organization is verified.",
          ],
        },
        {
          title: "Publish accurate roles",
          points: [
            "Describe the real role, location, experience range, shift, and employment type.",
            "Disclose salary only if it is accurate; do not advertise roles you are not hiring for.",
            "Do not include discriminatory requirements, except where permitted by law and clearly noted.",
            "Close or pause roles that are filled or on hold.",
          ],
        },
        {
          title: "Handle released candidates responsibly",
          points: [
            "Use released contact details and resumes only to evaluate and interview for the released opening.",
            "Do not resell, share, or redistribute candidate data with third parties.",
            "Record interview schedules and hiring outcomes so candidates see accurate status.",
          ],
        },
        {
          title: "Never charge candidates",
          points: [
            "Do not request fees, deposits, or payments from candidates at any stage.",
            "Violations can lead to role removal or account suspension.",
          ],
        },
      ]}
    />
  );
}
