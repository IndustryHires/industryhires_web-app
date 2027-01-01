import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms & Conditions for candidates, companies and recruitment agencies using VACENCO.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro={
        "Effective Date: January 2027\n\nWelcome to VACENCO. By accessing or using our platform, you agree to the following Terms & Conditions."
      }
      sections={[
        {
          title: "Acceptance of Terms",
          body: (
            <p>
              By registering or using VACENCO, you agree to follow these Terms &amp; Conditions and
              applicable platform policies.
            </p>
          ),
        },
        {
          title: "Candidate Responsibilities",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>Provide accurate personal and professional information.</li>
              <li>Upload genuine and updated resumes.</li>
              <li>Apply for relevant job opportunities.</li>
              <li>Do not submit false information or documents.</li>
            </ul>
          ),
        },
        {
          title: "Company & Agency Responsibilities",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>Submit valid documents for account verification.</li>
              <li>Maintain accurate company or agency details.</li>
              <li>Follow fair and professional recruitment practices.</li>
              <li>Do not misuse candidate information.</li>
            </ul>
          ),
        },
        {
          title: "Job Posting Rules",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>Post only genuine job vacancies.</li>
              <li>Provide accurate job descriptions and requirements.</li>
              <li>Recruitment agencies must have client authorisation before posting jobs.</li>
              <li>VACENCO may remove misleading or unauthorised job listings.</li>
            </ul>
          ),
        },
        {
          title: "Screening & Recruitment Process",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>VACENCO uses AI-assisted screening and human review.</li>
              <li>
                Screening Assessment Reports provide job-related candidate evaluation details.
              </li>
              <li>Screening does not guarantee selection or employment.</li>
              <li>Final hiring decisions remain with employers or recruitment agencies.</li>
            </ul>
          ),
        },
        {
          title: "Fees & Payments",
          body: (
            <>
              <p className="mb-3">
                Currently, VACENCO provides the following services free of charge:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Candidate registration, job applications and shortlisting.</li>
                <li>Company registration and job posting.</li>
                <li>Recruitment agency registration and job posting.</li>
              </ul>
              <p className="mt-4">
                VACENCO may introduce paid plans or service charges in the future. Any applicable
                charges will be communicated in advance.
              </p>
            </>
          ),
        },
        {
          title: "Account Suspension & Termination",
          body: (
            <p>
              VACENCO may restrict or suspend accounts involved in fraudulent activities, misleading
              job postings or violations of platform policies.
            </p>
          ),
        },
        {
          title: "Platform Disclaimer",
          body: (
            <p>
              VACENCO connects candidates, companies and recruitment agencies. We do not guarantee
              interviews, job offers or employment.
            </p>
          ),
        },
        {
          title: "Changes to Terms",
          body: (
            <p>
              VACENCO may update these Terms &amp; Conditions when required. Updated terms will be
              published on this page.
            </p>
          ),
        },
        {
          title: "Contact Us",
          body: (
            <p>
              For questions regarding these Terms &amp; Conditions, contact VACENCO through our{" "}
              <Link href="/contact" className="link">
                Contact Us
              </Link>{" "}
              page.
            </p>
          ),
        },
      ]}
      footnote="By using VACENCO, you agree to these Terms & Conditions."
    />
  );
}
