import type { Metadata } from "next";
import { MapPin, SealCheck, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { InfoPage } from "@/components/marketing/info-page";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "IndustryHires connects industrial professionals with verified plants and mandated agencies across Gujarat’s chemical and manufacturing belts.",
};

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About IndustryHires"
      title="A screened hiring platform built for Gujarat’s industrial belts."
      intro="IndustryHires helps process engineers, EHS officers, QA/QC chemists, operators, and plant leaders find verified openings in Ankleshwar, Panoli, Jhagadia, Dahej, and beyond — and helps plants and agencies receive screened shortlists instead of unfiltered CV inboxes."
      ctas={[
        { label: "Search Jobs", href: "/jobs" },
        { label: "Contact Us", href: "/contact" },
      ]}
      highlights={[
        {
          icon: <MapPin size={20} weight="duotone" aria-hidden="true" />,
          title: "Focused on industry",
          body: "We concentrate on chemical, pharma, specialty, and manufacturing roles so listings, filters, and screening reflect real plant requirements.",
        },
        {
          icon: <SealCheck size={20} weight="duotone" aria-hidden="true" />,
          title: "Verified organizations",
          body: "Every company and recruitment agency is verified by our operations team before it can publish a role, and every role is moderated before it goes live.",
        },
        {
          icon: <ShieldCheck size={20} weight="duotone" aria-hidden="true" />,
          title: "Consent-first screening",
          body: "Candidate profiles are shared with an employer only after explicit consent, operations screening, and an auditable release.",
        },
      ]}
      stepsTitle="How we work"
      steps={[
        {
          title: "Verify",
          body: "Organizations submit verification documents; our team approves them before any job is published.",
        },
        {
          title: "Screen",
          body: "Applications are reviewed against plant requirements, experience, and candidate interest.",
        },
        {
          title: "Release",
          body: "Only shortlisted candidates are released to the hiring team, with a full audit trail.",
        },
      ]}
      closing={{
        title: "Join the platform that keeps hiring accountable.",
        ctas: [
          { label: "Register", href: "/register" },
          { label: "How Screening Works", href: "/how-screening-works" },
        ],
      }}
    />
  );
}
