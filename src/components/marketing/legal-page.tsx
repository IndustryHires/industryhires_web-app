import type { ReactNode } from "react";
import { PublicPage } from "@/components/public-page";

/** Long text in numbered sections: headings on the left, words on the right. */
export function LegalPage({
  title,
  intro,
  sections,
  footnote,
}: {
  title: string;
  intro?: ReactNode;
  sections: { title: string; body: ReactNode }[];
  footnote?: ReactNode;
}) {
  return (
    <PublicPage>
      <div className="page-copy">
        <h1 className="display page-title">{title}</h1>
        {intro && <p className="page-lead mb-0! whitespace-pre-line">{intro}</p>}
      </div>
      <div className="panel px-(--pad) py-3 lg:px-10">
        {sections.map((section, i) => (
          <section
            key={section.title}
            className="grid gap-x-10 gap-y-3 border-border py-8 not-first:border-t lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-11"
          >
            <h2 className="display text-3xl text-balance">
              {i + 1}. {section.title}
            </h2>
            <div className="max-w-[66ch] text-lg">{section.body}</div>
          </section>
        ))}
        {footnote && <p className="border-t border-border py-8 text-lg">{footnote}</p>}
      </div>
    </PublicPage>
  );
}
