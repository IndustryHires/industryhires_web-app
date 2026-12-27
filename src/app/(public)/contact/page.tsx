import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/marketing/contact-form";
import { PublicPage } from "@/components/public-page";
import { Tile } from "@/components/tile";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Vacenco team about candidate, company, or recruitment agency questions.",
};

export default function ContactPage() {
  return (
    <PublicPage>
      <div className="page-copy">
        <h1 className="display page-title">Contact us</h1>
        <p className="page-lead mb-0!">
          Ask about registering, verification or a job. Our team will reply by email.
        </p>
      </div>

      <div className="cells mt-0! lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Tile className="lg:p-10!">
          <h2 className="display tile-title mb-6">Send a message</h2>
          <ContactForm />
        </Tile>
        <div className="grid gap-(--gap)">
          <Tile tone="black">
            <h2 className="display tile-title">Email</h2>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-link mt-3! break-all">
              {SUPPORT_EMAIL}
            </a>
          </Tile>
          <Tile>
            <h2 className="display tile-title">Where we work</h2>
            <p className="tile-text">
              Chemical, pharma and manufacturing plants in any country.
            </p>
          </Tile>
          <Tile>
            <h2 className="display tile-title">Quick answers</h2>
            <ul className="ticks mb-0!">
              <li>
                <Link href="/how-screening-works" className="link">
                  How screening works
                </Link>
              </li>
              <li>
                <Link href="/guidelines/candidates" className="link">
                  Rules for candidates
                </Link>
              </li>
              <li>
                <Link href="/guidelines/employers" className="link">
                  Rules for employers
                </Link>
              </li>
              <li>
                <Link href="/guidelines/agencies" className="link">
                  Rules for agencies
                </Link>
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </PublicPage>
  );
}
