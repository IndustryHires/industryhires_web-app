import type { Metadata } from "next";
import { GuidelinesPage } from "@/components/marketing/guidelines-page";

export const metadata: Metadata = {
  title: "Agency Guidelines",
  description:
    "Rules for recruitment agencies on Vacenco: client agreements, confidential names and how to treat candidates.",
};

export default function AgencyGuidelinesPage() {
  return (
    <GuidelinesPage
      title="Rules for agencies"
      intro="For recruitment agencies that post jobs for client companies."
      sections={[
        {
          title: "Verify your agency",
          points: [
            "Send us valid registration documents. We must approve them before you can post.",
            "Keep your agency’s contact details and team list correct.",
          ],
        },
        {
          title: "Post only when a client has asked you",
          points: [
            "Have an active hiring mandate from the client company before you submit a job.",
            "Confirm the mandate and add notes about it on every job. We may ask for proof.",
            "Do not post jobs that do not exist just to collect resumes.",
          ],
        },
        {
          title: "Confidential clients",
          points: [
            "You may hide the client’s name on the public job page. Our administrators can still see it, so they can check the job.",
            "Do not tell candidates a confidential client’s name until the client allows it.",
          ],
        },
        {
          title: "Treat candidates fairly",
          points: [
            "Use a candidate’s details only for the job they were sent to you for.",
            "Do not sell or pass on profiles or resumes.",
            "Never charge candidates for applying, being shortlisted or being placed.",
          ],
        },
      ]}
    />
  );
}
