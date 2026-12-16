import type { Metadata } from "next";
import { Buildings, SealCheck, Users } from "@phosphor-icons/react/dist/ssr";
import { InfoPage } from "@/components/marketing/info-page";

export const metadata: Metadata = {
  title: "For Companies",
  description:
    "Plants and factories: get verified, publish moderated industrial roles, and interview screened candidates across Gujarat with IndustryHires.",
};

export default function CompaniesPage() {
  return (
    <InfoPage
      eyebrow="For Plants, Factories & Manufacturers"
      title="Hire screened plant talent without the CV noise."
      intro="Register your company, complete one-time verification, and publish moderated roles. IndustryHires screens every applicant for plant readiness and releases only suitable profiles to your hiring team."
      ctas={[
        { label: "Register Company", href: "/register?role=company" },
        { label: "Employer Guidelines", href: "/guidelines/employers" },
      ]}
      highlights={[
        {
          icon: <SealCheck size={20} weight="duotone" aria-hidden="true" />,
          title: "Verified employer badge",
          body: "Upload a GST certificate, factory registration, or letterhead once and earn a verified badge on every opening.",
        },
        {
          icon: <Users size={20} weight="duotone" aria-hidden="true" />,
          title: "Team access",
          body: "Invite colleagues as Owner, Admin, or Recruiter so HR and plant leads work from the same hiring desk.",
        },
        {
          icon: <Buildings size={20} weight="duotone" aria-hidden="true" />,
          title: "Screened shortlists",
          body: "Review released candidates, download authorized resumes, schedule interviews, and record outcomes.",
        },
      ]}
      stepsTitle="From registration to hire"
      steps={[
        {
          title: "Verify your company",
          body: "Complete your organization profile and submit verification for admin approval.",
        },
        {
          title: "Publish a moderated role",
          body: "Describe the role, skills, experience range, and shift. Admin moderation precedes publication.",
        },
        {
          title: "Interview released candidates",
          body: "Open screened profiles released to you and manage interviews and joining outcomes.",
        },
      ]}
      closing={{
        title: "Looking for hiring through an agency instead?",
        ctas: [
          { label: "Recruitment Agencies", href: "/agencies" },
          { label: "Register Company", href: "/register?role=company" },
        ],
      }}
    />
  );
}
