import Link from "next/link";
import { HeroSearch } from "@/components/home/hero-search";
import { Tile, TilePhoto } from "@/components/tile";
import { getHomeBoard, getHomeTaxonomies } from "@/lib/home-data";
import type { TaxonomyItem } from "@/lib/api/types";
import crew from "../../../public/images/plant/crew.jpg";
import pipes from "../../../public/images/plant/pipes.jpg";
import tower from "../../../public/images/plant/tower.jpg";
import works from "../../../public/images/plant/works.jpg";

const headline = ["Connecting", "Industrial", "Talent", "Worldwide."];

function SearchSelect({
  id,
  name,
  label,
  all,
  items,
}: {
  id: string;
  name: string;
  label: string;
  all: string;
  items?: TaxonomyItem[];
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue="">
        <option value="">{all}</option>
        {items?.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export async function Intro() {
  const taxonomies = await getHomeTaxonomies();

  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro-copy">
        <h1 id="intro-title" className="display intro-title">
          {headline.map((line) => (
            <span key={line} className="rise">
              <span>{line}</span>{" "}
            </span>
          ))}
        </h1>
        <p className="intro-lead">Verified Employers. Trusted Industrial Opportunities.</p>
      </div>
      <HeroSearch>
        <SearchSelect
          id="hero-department"
          name="departmentId"
          label="Department"
          all="Any department"
          items={taxonomies?.departments}
        />
        <SearchSelect
          id="hero-location"
          name="locationId"
          label="Location"
          all="Any location"
          items={taxonomies?.locations}
        />
      </HeroSearch>
    </section>
  );
}

/** The first bento grid. It opens as a tilted plane behind the headline and lies flat as you scroll. */
export async function IntroGrid() {
  const board = await getHomeBoard();

  return (
    <section className="plane-stage" aria-label="At a glance">
      <div className="bento bento-intro" data-plane>
        <Tile area="worker" tone="photo" lift={70}>
          <TilePhoto
            src={crew}
            alt="Plant workers in helmets, safety glasses and coveralls stand on a railed platform"
            sizes="(min-width: 1024px) 33vw, 100vw"
            position="50% 40%"
            eager
          />
        </Tile>
        <Tile area="count" tone="yellow" lift={130}>
          <a href="#jobs" className="count">
            {board && board.total > 0 ? (
              <>
                <span className="display count-number">{board.total}</span>
                <span className="count-label">{board.total === 1 ? "job" : "jobs"} open now</span>
              </>
            ) : (
              <span className="display tile-title">See the job board</span>
            )}
          </a>
        </Tile>
        <Tile area="free" tone="black" lift={50}>
          <p className="tile-label">For job seekers</p>
          <div className="free">
            <h2 className="display free-title">
              100% Free for Candidates
            </h2>
            <ul className="ticks">
              <li>No charges for registration or applying.</li>
              <li>VACENCO never asks candidates to pay for job opportunities.</li>
            </ul>
            <Link href="/guidelines/candidates" className="text-link">
              Rules for candidates
            </Link>
          </div>
        </Tile>
        <Tile area="pipes" tone="photo" lift={20}>
          <TilePhoto
            src={pipes}
            alt=""
            sizes="(min-width: 1024px) 33vw, 50vw"
            position="50% 25%"
            eager
          />
        </Tile>
        <Tile area="tower" tone="photo" lift={110}>
          <TilePhoto src={tower} alt="" sizes="(min-width: 1024px) 17vw, 50vw" eager />
        </Tile>
        <Tile area="works" tone="photo" lift={30}>
          <TilePhoto
            src={works}
            alt="Columns, drums and pipework at a process plant"
            sizes="(min-width: 1024px) 17vw, 50vw"
            eager
          />
        </Tile>
        <Tile area="profile" lift={90}>
          <p className="profile-label">New here?</p>
          <h2 className="display tile-title">Create Your Profile</h2>
          <div className="tile-text">
            <p className="font-bold">Get screened. Get noticed. Get connected.</p>
            <p>
              Our team reviews your profile and contacts you before sharing suitable opportunities
              with verified employers.
            </p>
          </div>
          <Link href="/register?role=candidate" className="button button-ink">
            Create a profile
          </Link>
        </Tile>
      </div>
    </section>
  );
}
