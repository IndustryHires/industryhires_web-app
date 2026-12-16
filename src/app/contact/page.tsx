import type { Metadata } from "next";
import Link from "next/link";
import { EnvelopeSimple, MapPin } from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/marketing/contact-form";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the IndustryHires team about candidate, company, or recruitment agency questions.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <section className="border-b border-border bg-surface py-14 lg:py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
              Contact
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[1.08] text-text sm:text-5xl">
              Contact Us
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Questions about registering, verification, or a job listing? Send us a
              message and our operations team will get back to you.
            </p>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="rounded-xl border border-border bg-surface p-6 shadow-card sm:p-8 lg:col-span-7">
              <h2 className="font-display text-2xl text-text">Send a message</h2>
              <div className="mt-5">
                <ContactForm />
              </div>
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <EnvelopeSimple size={20} weight="duotone" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-xl text-text">Email</h2>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="mt-1 inline-block text-sm font-medium text-accent underline underline-offset-2"
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>

              <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <MapPin size={20} weight="duotone" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-xl text-text">Service area</h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Ankleshwar · Panoli · Jhagadia · Dahej, Gujarat, India
                </p>
              </div>

              <p className="text-sm text-muted-fg">
                Looking for answers first? See{" "}
                <Link
                  href="/how-screening-works"
                  className="font-medium text-accent underline underline-offset-2"
                >
                  How Screening Works
                </Link>{" "}
                or our{" "}
                <Link
                  href="/guidelines/candidates"
                  className="font-medium text-accent underline underline-offset-2"
                >
                  guidelines
                </Link>
                .
              </p>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
