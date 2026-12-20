import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy & Consent Policy",
  description:
    "How Vacenco collects, screens, and shares candidate profiles and resumes only after explicit consent and admin release.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy & Consent Policy"
      intro="Effective from December 2026."
      sections={[
        {
          title: "Sharing your application",
          body: (
            <p>
              When you apply to a job, we record your consent. It allows our screening team to
              review your application and, only if you are shortlisted, to send your profile and the
              resume you applied with to the verified employer or agency for that job.
            </p>
          ),
        },
        {
          title: "Storing your resume",
          body: (
            <p>
              Resumes and company documents are kept in private storage. To open one, a person must
              be signed in and allowed to see it, and the download link works only for a short time.
              We record every download in our audit log.
            </p>
          ),
        },
        {
          title: "Keeping employers apart",
          body: (
            <p>
              Employers and agencies cannot see your application until a Vacenco
              administrator sends it to them. This is done for one application and one organization
              at a time. Other organizations never receive your profile or resume.
            </p>
          ),
        },
        {
          title: "Managing your data",
          body: (
            <p>
              You can change your profile and preferences, or delete resumes, at any time from{" "}
              <Link href="/candidate/profile" className="link">
                your profile
              </Link>
              . Applications you have already sent keep the details and resume you applied with, for
              compliance and active hiring records.
            </p>
          ),
        },
      ]}
    />
  );
}
