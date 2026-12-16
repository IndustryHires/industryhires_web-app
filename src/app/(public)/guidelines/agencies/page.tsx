import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Agency Guidelines",
  description:
    "Mandate confirmation, client confidentiality, and conduct rules for recruitment agencies on IndustryHires.",
};

export default function AgencyGuidelinesPage() {
  return (
    <GuidelinesPage
      eyebrow="Guidelines"
      title="Agency Guidelines"
      intro="Rules for recruitment agencies posting roles on behalf of client companies."
      sections={[
        {
          title: "Verify your agency",
          points: [
            "Submit valid registration documents for admin approval before posting.",
            "Keep your agency contact and team details accurate.",
          ],
        },
        {
          title: "Post only on confirmed mandates",
          points: [
            "Hold an active hiring mandate from the client company before submitting any role.",
            "Confirm the mandate and add audit notes on every role; moderators may ask for supporting evidence.",
            "Do not post speculative roles to collect resumes.",
          ],
        },
        {
          title: "Client confidentiality",
          points: [
            "You may keep the client company name confidential on public listings; it remains visible to administrators for verification.",
            "Never disclose a confidential client name to candidates before the client authorizes it.",
          ],
        },
        {
          title: "Candidate handling and conduct",
          points: [
            "Use released candidate data only for the specific mandate it was released for.",
            "Do not resell or redistribute candidate profiles or resumes.",
            "Never charge candidates any fee for applying, placement, or shortlisting.",
          ],
        },
      ]}
    />
  );
}
