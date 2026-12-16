import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Buildings,
  CheckCircle,
  Handshake,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/images";

export const metadata: Metadata = {
  title: "For Employers & Agencies",
  description:
    "Hire screened chemical and manufacturing talent across Ankleshwar, Panoli, Jhagadia, and Dahej with zero unfiltered CV noise.",
};

export default function EmployersPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-surface py-14 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                <ShieldCheck size={14} weight="fill" aria-hidden="true" />
                For Plants, Factories &amp; Mandated Agencies
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-text sm:text-5xl">
                Receive screened shortlists, not hundreds of irrelevant CVs.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-text-secondary">
                IndustryHires verifies every hiring organization, moderates
                every role, and manually screens candidates for Gujarat plant
                readiness before releasing their profiles to your desk.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/register?role=company">
                    Register Company
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/register?role=agency">Register Agency</Link>
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
              <Image
                src={images.employers}
                alt="Plant operations leads reviewing distributed control system telemetry during a shift handover"
                width={640}
                height={400}
                preload
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Company vs Agency Side-by-Side */}
        <section className="border-b border-border py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-text sm:text-3xl">
              Built for both direct plant HR and mandated recruitment agencies
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <article className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-card">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Buildings size={20} weight="duotone" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-text">
                    Plant &amp; Factory HR Teams
                  </h3>
                  <p className="mt-2 text-sm text-muted-fg">
                    Direct hiring for chemical, API, pharma, specialty, and
                    manufacturing units across GIDC estates.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-text-secondary">
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Verified employer badge on every published opening
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Multi-user team roles (Owner, Admin, Recruiter)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Direct resume downloads, interview scheduling &amp; outcome tracking
                    </li>
                  </ul>
                </div>
                <Button asChild className="mt-6 w-fit" size="md">
                  <Link href="/register?role=company">Start as a Company</Link>
                </Button>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-card">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Handshake size={20} weight="duotone" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-text">
                    Mandated Recruitment Agencies
                  </h3>
                  <p className="mt-2 text-sm text-muted-fg">
                    Specialized industrial staffing firms hiring on confirmed
                    client mandates with confidential client controls.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-text-secondary">
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Built-in mandate confirmation &amp; audit notes per role
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Toggle client company visibility (public or confidential)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={17} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
                      Receive admin-screened shortlists straight to your agency desk
                    </li>
                  </ul>
                </div>
                <Button asChild variant="secondary" className="mt-6 w-fit" size="md">
                  <Link href="/register?role=agency">Start as an Agency</Link>
                </Button>
              </article>
            </div>
          </div>
        </section>

        {/* 3-Stage Workflow */}
        <section className="py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-text">
              How employer onboarding works
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Verify your organization",
                  body: "Complete your organization profile and upload a verification document (GST, factory registration, or company letterhead) for one-time admin review.",
                },
                {
                  step: "02",
                  title: "Publish moderated roles",
                  body: "Author industrial roles with skills, experience range, shift, and optional salary disclosure. Agencies confirm hiring mandates before admin approval.",
                },
                {
                  step: "03",
                  title: "Interview screened candidates",
                  body: "Open released candidate profiles, download verified PDF/DOCX resumes, schedule interviews, and log final selection or joining outcomes.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-surface p-6 shadow-card"
                >
                  <span className="font-mono-code text-xs font-semibold text-accent">
                    STAGE {item.step}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-text">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-fg">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
