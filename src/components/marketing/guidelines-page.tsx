import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";

export type GuidelinesPageProps = {
  title: string;
  intro?: string;
  sections: Array<{ title: string; points: string[] }>;
  /** One thing everyone must know, shown under the rules. */
  important?: string;
};

/** Rules for one group of users. Same layout as the privacy and terms pages. */
export function GuidelinesPage({ title, intro, sections, important }: GuidelinesPageProps) {
  return (
    <LegalPage
      title={title}
      intro={intro}
      sections={sections.map((section) => ({
        title: section.title,
        body: (
          <ul className="list-disc space-y-2 pl-5">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        ),
      }))}
      footnote={
        <>
          {important && (
            <span className="mb-5 block">
              <strong>Important:</strong> {important}
            </span>
          )}
          Read these guidelines together with our{" "}
          <Link href="/terms" className="link">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="link">
            Privacy Policy
          </Link>
          . For assistance,{" "}
          <Link href="/contact" className="link">
            contact VACENCO
          </Link>
          .
        </>
      }
    />
  );
}
