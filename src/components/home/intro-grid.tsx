import Link from "next/link";
import { HeroSearch } from "@/components/home/hero-search";
import { Tile, TilePhoto } from "@/components/tile";
import { getHomeBoard, getHomeTaxonomies } from "@/lib/home-data";
import type { TaxonomyItem } from "@/lib/api/types";
import pipes from "../../../public/images/plant/pipes.jpg";
import tower from "../../../public/images/plant/tower.jpg";
import worker from "../../../public/images/plant/worker.jpg";
import works from "../../../public/images/plant/works.jpg";

const headline = ["Jobs in", "the world’s", "chemical", "plants"];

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
        <p className="intro-lead">We check every employer before they can post a job.</p>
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
          id="hero-estate"
          name="locationId"
          label="Estate"
          all="Any estate"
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
            src={worker}
            alt="A plant worker in a safety vest checks a valve on a pipe line"
            sizes="(min-width: 1024px) 33vw, 100vw"
            position="40% 50%"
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
              Free.
              <br />
              Always.
            </h2>
            <ul className="ticks">
              <li>We never charge you to apply or to be shortlisted.</li>
              <li>If anyone asks you for money or bank details, tell us.</li>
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
          <h2 className="display tile-title">New here?</h2>
          <p className="tile-text">
            Create a profile once. Your resume is shared only when you agree.
          </p>
          <Link href="/register?role=candidate" className="button button-ink">
            Create a profile
          </Link>
        </Tile>
      </div>
    </section>
  );
}
