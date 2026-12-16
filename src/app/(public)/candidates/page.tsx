import type { Metadata } from "next";
import { FileText, LockKey, UserCircle } from "@phosphor-icons/react/dist/ssr";
import { InfoPage } from "@/components/marketing/info-page";

export const metadata: Metadata = {
  title: "For Candidates",
  description:
    "Create an industrial profile, keep role-tailored resumes, and apply to verified Gujarat plant jobs with explicit consent. Register free on IndustryHires.",
};

export default function CandidatesPage() {
  return (
    <InfoPage
      eyebrow="For Engineers & Plant Professionals"
      title="Find verified industrial jobs. Share your resume only when you choose."
      intro="Register once, build your industrial profile, and apply to moderated openings from verified plants and mandated agencies across Gujarat. Track every application from submission to interview in one place."
      ctas={[
        { label: "Register as Candidate", href: "/register?role=candidate" },
        { label: "Search Jobs", href: "/jobs" },
      ]}
      highlights={[
        {
          icon: <UserCircle size={20} weight="duotone" aria-hidden="true" />,
          title: "One industrial profile",
          body: "Capture your experience, skills, qualifications, and preferred belts so screeners understand your plant background.",
        },
        {
          icon: <FileText size={20} weight="duotone" aria-hidden="true" />,
          title: "Role-tailored resumes",
          body: "Keep up to 5 resumes (PDF, DOC, DOCX) and choose the right one for each application.",
        },
        {
          icon: <LockKey size={20} weight="duotone" aria-hidden="true" />,
          title: "Consent on every application",
          body: "Your profile and resume reach an employer only if you are shortlisted and released by our operations team.",
        },
      ]}
      stepsTitle="Get started in three steps"
      steps={[
        {
          title: "Create your account",
          body: "Register with your email, then verify it to activate your candidate profile.",
        },
        {
          title: "Complete profile & upload resume",
          body: "Add your industrial experience and at least one resume ready to share.",
        },
        {
          title: "Apply and track",
          body: "Apply to verified openings and follow screening, interview, and outcome updates on your dashboard.",
        },
      ]}
      closing={{
        title: "Ready to move to your next plant role?",
        ctas: [
          { label: "Create Candidate Profile", href: "/register?role=candidate" },
          { label: "Candidate Guidelines", href: "/guidelines/candidates" },
        ],
      }}
    />
  );
}
