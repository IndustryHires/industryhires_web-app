import { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Closes the gap after the A, so the name reads as one word. */
const KERN = 8;
const SWOOSH = "M2 46Q29 41.5 62 15.5 33 47 2 46z";

/**
 * The Vacenco lockup, in one colour. The mark is the V of the name: a person with raised arms
 * crossed by a swoosh, with the arms cut away around the swoosh so it reads as passing over them.
 * The A has no crossbar and holds a solid triangle. Everything uses currentColor: black on light
 * backgrounds, white on dark. Source files: public/brand/ and scripts/brand/.
 */
export function SiteLogo({
  className,
  ink = false,
  href = "/",
}: {
  className?: string;
  /** Black logo, for light backgrounds. Otherwise white, for dark ones. */
  ink?: boolean;
  href?: string;
}) {
  // The logo can appear twice on a page (header and footer), so each needs its own mask id.
  const gap = `vacenco-gap-${useId().replace(/:/g, "")}`;

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center",
        ink ? "text-(--ink)" : "text-white",
        className,
      )}
    >
      <svg
        viewBox={`0 4 ${309 - KERN} 58`}
        role="img"
        aria-label="Vacenco"
        fill="currentColor"
        className="h-8.5 w-auto shrink-0 max-[379px]:h-7"
      >
        <defs>
          <mask id={gap} maskUnits="userSpaceOnUse" x="-8" y="-8" width="80" height="80">
            <rect x="-8" y="-8" width="80" height="80" fill="#fff" />
            <path d={SWOOSH} fill="#000" stroke="#000" strokeWidth="3.4" strokeLinejoin="round" />
          </mask>
        </defs>
        <g mask={`url(#${gap})`}>
          <path d="M5 11h14.5L36.5 50 32 59z" />
          <path d="M32 59 51.5 10H59L35.5 59z" />
        </g>
        <circle cx="37" cy="14.5" r="6.5" />
        <path d={SWOOSH} />
        <path d="M47 52 69 12 91 52H80.5L69 31 57.5 52z" />
        <path d="M69 37.5 76 52H62z" />
        <g transform={`translate(${-KERN} 0)`}>
          <path d="M140.53 12h30v9h-21v6.5h17v9h-17v6.5h21v9h-30z" />
          <path d="M178.53 52V12h9l20 28V12h9v40h-9L187.53 24v28z" />
          <g fill="none" stroke="currentColor" strokeWidth="9">
            <path d="M129.52 21.63A15.5 15.5 0 1 0 129.52 42.37" />
            <path d="M256.05 21.63A15.5 15.5 0 1 0 256.05 42.37" />
            <circle cx="287.06" cy="32" r="15.5" />
          </g>
        </g>
      </svg>
    </Link>
  );
}
