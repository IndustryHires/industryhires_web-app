import type { Metadata } from "next";
import { Eye, Handshake, SealCheck } from "@phosphor-icons/react/dist/ssr";
import { InfoPage } from "@/components/marketing/info-page";

export const metadata: Metadata = {
  title: "For Recruitment Agencies",
  description:
    "Mandated industrial recruitment agencies: post roles on confirmed client mandates with confidential client controls and screened shortlists on IndustryHires.",
};

export default function AgenciesPage() {
  return (
    <InfoPage
      eyebrow="For Mandated Recruitment Agencies"
      title="Fill client mandates with screened industrial candidates."
      intro="Verified agencies publish roles on confirmed client mandates, choose whether the client name is public or confidential, and receive admin-screened shortlists directly on their agency desk."
      ctas={[
        { label: "Register Agency", href: "/register?role=agency" },
        { label: "Agency Guidelines", href: "/guidelines/agencies" },
      ]}
      highlights={[
        {
          icon: <Handshake size={20} weight="duotone" aria-hidden="true" />,
          title: "Mandate confirmation",
          body: "Confirm the client mandate and add audit notes on every role so moderators can approve with confidence.",
        },
        {
          icon: <Eye size={20} weight="duotone" aria-hidden="true" />,
          title: "Confidential clients",
          body: "Hide the client company name on public listings while keeping it on record for internal verification.",
        },
        {
          icon: <SealCheck size={20} weight="duotone" aria-hidden="true" />,
          title: "Verified agency status",
          body: "Candidates see a Mandated Agency tag backed by verification, which builds trust in your listings.",
        },
      ]}
      stepsTitle="How agencies get started"
      steps={[
        {
          title: "Register & verify",
          body: "Create your agency account and submit verification documents for approval.",
        },
        {
          title: "Post on a confirmed mandate",
          body: "Publish roles with the client mandate confirmed and your preferred client-name visibility.",
        },
        {
          title: "Receive screened shortlists",
          body: "Review released candidates, schedule interviews, and log outcomes for your client.",
        },
      ]}
      closing={{
        title: "Partner with IndustryHires for your next mandate.",
        ctas: [
          { label: "Register Agency", href: "/register?role=agency" },
          { label: "Companies", href: "/companies" },
        ],
      }}
    />
  );
}
