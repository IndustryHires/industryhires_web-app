import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const footerColumns: Array<{
  heading: string;
  links: Array<{ href: string; label: string }>;
}> = [
  {
    heading: "Platform",
    links: [
      { href: "/jobs", label: "Search Jobs" },
      { href: "/candidates", label: "Candidates" },
      { href: "/companies", label: "Companies" },
      { href: "/agencies", label: "Recruitment Agencies" },
      { href: "/how-screening-works", label: "How Screening Works" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact Us" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
  {
    heading: "Guidelines",
    links: [
      { href: "/guidelines/candidates", label: "Candidate Guidelines" },
      { href: "/guidelines/employers", label: "Employer Guidelines" },
      { href: "/guidelines/agencies", label: "Agency Guidelines" },
    ],
  },
  {
    heading: "Portals",
    links: [
      { href: "/login", label: "Login" },
      { href: "/register?role=candidate", label: "Candidate Register" },
      { href: "/register?role=company", label: "Employer Register" },
      { href: "/register?role=agency", label: "Agency Register" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-canvas">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <BrandMark href="/" compact />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">
              Screened industrial recruitment across Gujarat’s chemical and
              manufacturing belts — Ankleshwar, Panoli, Jhagadia, and Dahej.
              No profile reaches an employer without IndustryHires operations
              review and explicit release.
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.heading} className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-text">
                {col.heading}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-muted-fg">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-fg sm:flex-row sm:items-center">
          <p>© 2026 IndustryHires. All rights reserved.</p>
          <p className="font-mono-code text-[11px] text-muted-fg">
            Gujarat Chemical &amp; Manufacturing Corridor
          </p>
        </div>
      </div>
    </footer>
  );
}
