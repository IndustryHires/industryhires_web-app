import Link from "next/link";
import { SiteLogo } from "@/components/site-logo";

const footerColumns: Array<{
  heading: string;
  links: Array<{ href: string; label: string }>;
}> = [
  {
    heading: "Looking for work",
    links: [
      { href: "/jobs", label: "Find jobs" },
      { href: "/candidates", label: "For job seekers" },
      { href: "/register?role=candidate", label: "Create a profile" },
      { href: "/guidelines/candidates", label: "Rules for candidates" },
    ],
  },
  {
    heading: "IndustryHires",
    links: [
      { href: "/about", label: "About us" },
      { href: "/how-screening-works", label: "How screening works" },
      { href: "/contact", label: "Contact us" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/login", label: "Log in" },
    ],
  },
  {
    heading: "Hiring",
    links: [
      { href: "/employers", label: "For employers" },
      { href: "/companies", label: "For companies" },
      { href: "/agencies", label: "For agencies" },
      { href: "/register?role=company", label: "Register a company" },
      { href: "/register?role=agency", label: "Register an agency" },
      { href: "/guidelines/employers", label: "Rules for employers" },
      { href: "/guidelines/agencies", label: "Rules for agencies" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="on-dark mt-auto border-t-8 border-(--safety-yellow) bg-(--ink) text-white">
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_3fr]">
          <div>
            <SiteLogo />
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed">
              Jobs in Gujarat’s chemical and manufacturing estates. We check every
              employer before they can post a job.
            </p>
          </div>

          {/* Two balanced columns on phones, three on larger screens. */}
          <div className="columns-2 gap-6 md:grid md:grid-cols-3">
            {footerColumns.map((col) => (
              <div key={col.heading} className="mb-6 break-inside-avoid md:mb-0">
                <h2 className="font-display text-xl">{col.heading}</h2>
                <ul className="mt-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-9 items-center text-base underline-offset-4 hover:text-(--safety-yellow) hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          </div>
        </div>

        <p className="mt-4 border-t border-white/35 pt-5 text-base md:mt-10">
          © 2026 IndustryHires
        </p>
      </div>
    </footer>
  );
}
