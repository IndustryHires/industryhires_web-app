import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";

export type GuidelinesPageProps = {
  title: string;
  intro: string;
  sections: Array<{ title: string; points: string[] }>;
};

/** Rules for one group of users. Same layout as the privacy and terms pages. */
export function GuidelinesPage({ title, intro, sections }: GuidelinesPageProps) {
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
          Read these together with our{" "}
          <Link href="/terms" className="link">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="link">
            privacy policy
          </Link>
          . If something is not clear,{" "}
          <Link href="/contact" className="link">
            contact us
          </Link>
          .
        </>
      }
    />
  );
}
