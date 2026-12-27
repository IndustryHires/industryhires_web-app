import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing candidates, verified companies, and mandated recruitment agencies on Vacenco.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="Effective from December 2026."
      sections={[
        {
          title: "Candidates",
          body: (
            <p>
              Candidates must give truthful experience and qualifications and upload authentic
              resume files (PDF, DOC or DOCX, up to 5 MB). False credentials or files you are not
              allowed to use may lead to your account being suspended.
            </p>
          ),
        },
        {
          title: "Employer checks and job review",
          body: (
            <p>
              Companies and recruitment agencies must complete verification before they can submit
              jobs. Vacenco administrators review every job before it is published.
            </p>
          ),
        },
        {
          title: "Agencies and their clients",
          body: (
            <p>
              Before submitting any job, a recruitment agency must hold an active hiring mandate
              from the hiring company, and it must confirm the mandate details on every job. If the
              client wants to stay confidential, its name is not shown on the public listing, but we
              still verify it internally.
            </p>
          ),
        },
        {
          title: "Using candidate details",
          body: (
            <p>
              Contact details and resumes that we release may be used only to evaluate and interview
              the candidate for that specific job. They may not be resold or passed to anyone else.
            </p>
          ),
        },
      ]}
    />
  );
}
