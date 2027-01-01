import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy & Consent Policy",
  description:
    "How VACENCO collects, uses, shares and protects personal information throughout the recruitment process.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy & Consent Policy"
      intro={
        "Effective Date: January 2027\n\nVACENCO respects your privacy and is committed to protecting your personal information throughout the recruitment process."
      }
      sections={[
        {
          title: "Information We Collect",
          body: (
            <p>
              We collect information such as your name, contact details, education, work experience,
              skills, resumes and job preferences to provide our recruitment services.
            </p>
          ),
        },
        {
          title: "How We Use Your Information",
          body: (
            <p>
              Your information is used for candidate registration, job applications, screening,
              profile management and connecting suitable candidates with relevant employers and
              recruitment agencies.
            </p>
          ),
        },
        {
          title: "Candidate Screening & Assessment Reports",
          body: (
            <p>
              VACENCO uses AI-assisted screening and human review to assess candidate applications.
              Relevant screening details and Screening Assessment Reports may be shared with the
              respective employer or recruitment agency along with suitable candidate profiles.
            </p>
          ),
        },
        {
          title: "Sharing with Employers & Agencies",
          body: (
            <p>
              Candidate profiles and resumes are shared only with the relevant employer or
              recruitment agency for the applied job, with the candidate&apos;s consent. Your
              information is not made publicly available.
            </p>
          ),
        },
        {
          title: "Agency Candidate Database",
          body: (
            <p>
              Candidates joining VACENCO through an agency invitation link may be linked to that
              agency&apos;s candidate database with their consent. Their information is not
              automatically shared with the agency&apos;s clients.
            </p>
          ),
        },
        {
          title: "Data Storage & Security",
          body: (
            <p>
              VACENCO uses appropriate security measures to protect personal information and
              restrict access to authorised users. Information is retained only as required for
              recruitment, operational and legal purposes.
            </p>
          ),
        },
        {
          title: "Your Privacy Rights",
          body: (
            <p>
              You may request access, correction or deletion of your personal information, or
              withdraw consent where applicable, by contacting VACENCO.
            </p>
          ),
        },
        {
          title: "Contact Us",
          body: (
            <p>
              For privacy-related questions or requests, please contact VACENCO through our{" "}
              <Link href="/contact" className="link">
                Contact Us
              </Link>{" "}
              page.
            </p>
          ),
        },
      ]}
      footnote="By using VACENCO, you acknowledge this Privacy & Consent Policy and the applicable consent requirements for your activities on the platform."
    />
  );
}
