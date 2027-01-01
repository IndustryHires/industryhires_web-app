import type { StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Tile, TilePhoto } from "@/components/tile";

export type Action = { label: string; href: string };

const buttonTones = ["button-ink", "button-white"];

export function Actions({ items }: { items: Action[] }) {
  return (
    <div className="actions">
      {items.map((action, i) => (
        <Link
          key={action.href}
          href={action.href}
          className={`button ${buttonTones[i] ?? "button-white"}`}
        >
          {action.label}
        </Link>
      ))}
    </div>
  );
}

/** The first row of a page: the headline on the canvas with one photo beside it. */
export function Opening({
  title,
  lead,
  actions,
  photo,
  alt = "",
  position,
}: {
  title: string;
  lead: ReactNode;
  actions?: Action[];
  photo: StaticImageData;
  alt?: string;
  position?: string;
}) {
  return (
    <section className="opening">
      <div className="page-copy">
        <h1 className="display page-title">{title}</h1>
        <p className="page-lead">{lead}</p>
        {actions && <Actions items={actions} />}
      </div>
      <Tile tone="photo" className="cells-photo">
        <TilePhoto
          src={photo}
          alt={alt}
          sizes="(min-width: 1024px) 46vw, 100vw"
          position={position}
          eager
        />
      </Tile>
    </section>
  );
}

/** Steps in order, on one black tile. Three sit side by side; more become a list beside the heading. */
export function Stages({
  title,
  items,
}: {
  title: string;
  items: { title: string; body: string }[];
}) {
  const long = items.length > 3;
  return (
    <section className="cells">
      <Tile tone="black" className={long ? "tile-steps stages-long" : "tile-steps"}>
        <h2 className="display section-title">{title}</h2>
        <ol className="stages">
          {items.map((item, i) => (
            <li key={item.title}>
              {long && <p className="stage-count">Step {i + 1}</p>}
              <h3 className="display tile-title">{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </Tile>
    </section>
  );
}

/** A white or black tile with a heading, a sentence and an optional link. */
export function TextTile({
  title,
  children,
  link,
  tone,
  wide,
}: {
  title: string;
  children: ReactNode;
  link?: Action;
  tone?: "white" | "black" | "yellow";
  wide?: boolean;
}) {
  return (
    <Tile tone={tone} wide={wide}>
      <h2 className="display tile-title">{title}</h2>
      <p className="tile-text">{children}</p>
      {link && (
        <Link href={link.href} className="text-link">
          {link.label}
        </Link>
      )}
    </Tile>
  );
}

/** What a group of users gets: a heading tile, an optional photo, then one tile per point. */
export function Features({
  title,
  items,
  wide,
  photo,
  position,
}: {
  title: string;
  items: { title: string; body: string }[];
  /** Makes the heading two columns wide, to fill the last row. */
  wide?: boolean;
  photo: StaticImageData;
  position?: string;
}) {
  return (
    <section className="cells cells-3 features">
      <Tile tone="black" wide={wide}>
        <h2 className="display tile-title">{title}</h2>
      </Tile>
      <Tile tone="photo" className="cells-photo">
        <TilePhoto src={photo} alt="" sizes="(min-width: 1024px) 33vw, 100vw" position={position} />
      </Tile>
      {items.map((item, i) => (
        <Tile key={item.title}>
          <h3 className="display text-3xl text-balance">
            {i + 1}. {item.title}
          </h3>
          <p className="tile-text">{item.body}</p>
        </Tile>
      ))}
    </section>
  );
}

/** The last row of a page: one photo with the next step on it. */
export function Closing({
  title,
  lead,
  actions,
  photo,
  position,
}: {
  title: string;
  lead?: string;
  actions: Action[];
  photo: StaticImageData;
  position?: string;
}) {
  return (
    <section className="cells">
      <Tile tone="photo" className="closing">
        <TilePhoto src={photo} alt="" sizes="100vw" position={position} />
        <div className="photo-copy">
          <h2 className="display section-title">{title}</h2>
          {lead && <p className="mt-4 max-w-[46ch] text-xl">{lead}</p>}
          <div className="actions mt-6">
            {actions.map((action, i) => (
              <Link
                key={action.href}
                href={action.href}
                className={`button ${i === 0 ? "button-yellow" : "button-white"}`}
              >
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </Tile>
    </section>
  );
}
