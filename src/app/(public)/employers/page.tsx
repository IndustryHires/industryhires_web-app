import type { Metadata } from "next";
import Link from "next/link";
import { Opening } from "@/components/marketing/blocks";
import { PageMotion } from "@/components/marketing/page-motion";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import plant from "../../../../public/images/plant/plant.jpg";
import stack from "../../../../public/images/plant/stack.jpg";

export const metadata: Metadata = {
  title: "For Employers & Agencies",
  description:
    "VACENCO helps companies and recruitment agencies find suitable industrial candidates through AI-assisted screening and our team's review.",
};

export default function EmployersPage() {
  return (
    <PublicPage>
      <PageMotion>
        <Opening
          title="Hire Smarter. Save Time."
          lead="Connect with screened industrial talent through VACENCO. We help companies and recruitment agencies find suitable candidates through AI-assisted screening and our team's review."
          photo={plant}
          alt="Columns and pipework at a chemical plant"
        />

        <section className="cells cells-3 features">
          <Tile>
            <h2 className="display tile-title">For Companies</h2>
            <p className="tile-sub">Hire the Right Talent for Your Plant.</p>
            <ul className="ticks">
              <li>Manage single or multiple plant locations under one company account.</li>
              <li>
                Receive AI-screened and phone-verified candidate profiles with a screening
                assessment report.
              </li>
              <li>Shortlist candidates, share interview details and contact them directly.</li>
            </ul>
            <Link href="/companies" className="button button-ink">
              More for Companies
            </Link>
          </Tile>
          <Tile tone="black">
            <h2 className="display tile-title">For Recruitment Agencies</h2>
            <p className="tile-sub">Find Suitable Candidates for Your Clients.</p>
            <ul className="ticks">
              <li>Manage recruitment requirements for multiple client companies.</li>
              <li>Keep client identity confidential when required.</li>
              <li>
                Receive AI-screened and phone-verified candidate profiles with a screening
                assessment report.
              </li>
              <li>Shortlist candidates and invite them for interviews.</li>
            </ul>
            <Link href="/agencies" className="button button-white">
              More for Agencies
            </Link>
          </Tile>
          <Tile tone="photo" className="cells-photo">
            <TilePhoto
              src={stack}
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              position="50% 30%"
            />
          </Tile>
        </section>
      </PageMotion>
    </PublicPage>
  );
}
