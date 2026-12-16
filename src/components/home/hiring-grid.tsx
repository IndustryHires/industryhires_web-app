import Link from "next/link";
import { Tile, TilePhoto } from "@/components/home/tile";
import column from "../../../public/images/plant/column.jpg";
import night from "../../../public/images/plant/night.jpg";
import stack from "../../../public/images/plant/stack.jpg";

export function HiringGrid() {
  return (
    <section className="bento bento-hiring" data-rise-grid aria-labelledby="hiring-title">
      <Tile area="company" tone="photo">
        <TilePhoto
          src={night}
          alt="A process plant lit up at night"
          sizes="(min-width: 1024px) 66vw, 100vw"
          position="40% 50%"
        />
        <div className="company-copy">
          <h2 id="hiring-title" className="display section-title">
            Hiring for a plant?
          </h2>
          <p>See only the people we have already checked.</p>
          <Link href="/register?role=company" className="button button-yellow">
            Register a company
          </Link>
        </div>
      </Tile>
      <Tile area="stack" tone="photo">
        <TilePhoto src={stack} alt="" sizes="(min-width: 1024px) 33vw, 50vw" position="50% 30%" />
      </Tile>
      <Tile area="agency" tone="black">
        <h3 className="display tile-title">Recruitment agency?</h3>
        <p className="tile-text">Hire for your clients. You can keep their names private.</p>
        <Link href="/register?role=agency" className="button button-white">
          Register an agency
        </Link>
      </Tile>
      <Tile area="column" tone="photo">
        <TilePhoto src={column} alt="" sizes="(min-width: 1024px) 33vw, 50vw" position="30% 30%" />
      </Tile>
      <Tile area="trust" className="trust">
        <h3 className="display tile-title trust-title">Every employer is checked</h3>
        <p className="tile-text">
          A company sends us its documents before it can post. We also review each job before you
          see it.
        </p>
        <Link href="/employers" className="text-link">
          How it works for employers
        </Link>
      </Tile>
    </section>
  );
}
