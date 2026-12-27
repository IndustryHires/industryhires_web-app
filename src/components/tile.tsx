import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * One cell of a bento grid.
 * The outer element belongs to scroll movement and the body to the pointer tilt, so the two never clash.
 */
export function Tile({
  area,
  wide = false,
  lift = 0,
  tone = "white",
  className,
  children,
}: {
  /** Grid area name, set in home.css. */
  area?: string;
  /** Two columns wide on large screens. */
  wide?: boolean;
  /** How far the tile floats above the tilted grid, in pixels. */
  lift?: number;
  tone?: "white" | "black" | "yellow" | "photo";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("tile", wide && "wide")}
      style={{ gridArea: area, "--lift": lift } as CSSProperties}
      data-tile
    >
      <div className={cn("tile-body", `tone-${tone}`, className)} data-tile-body>
        {children}
      </div>
    </div>
  );
}

export function TilePhoto({
  src,
  alt,
  sizes,
  eager = false,
  position,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  eager?: boolean;
  position?: string;
}) {
  return (
    <div className="tile-photo" data-photo>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        style={position ? { objectPosition: position } : undefined}
      />
    </div>
  );
}
