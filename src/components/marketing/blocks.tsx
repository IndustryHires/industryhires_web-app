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

/** Three steps in order, on one black tile. */
export function Stages({
  title,
  items,
}: {
  title: string;
  items: { title: string; body: string }[];
}) {
  return (
    <section className="cells">
      <Tile tone="black" className="tile-steps">
        <h2 className="display section-title">{title}</h2>
        <ol className="stages">
          {items.map((item) => (
            <li key={item.title}>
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

/** The last row of a page: one photo with the next step on it. */
export function Closing({
  title,
  actions,
  photo,
  position,
}: {
  title: string;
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
