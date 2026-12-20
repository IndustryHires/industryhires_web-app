"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Tiles below the first screen rise out of depth once, as on the homepage.
 * Anything already in view when the page opens is left alone, so nothing flashes.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const below = gsap.utils
          .toArray<HTMLElement>("[data-tile]", root.current)
          .filter((tile) => tile.getBoundingClientRect().top > window.innerHeight);
        gsap.set(below, {
          transformPerspective: 1400,
          transformOrigin: "50% 100%",
          rotationX: -24,
          y: 110,
          z: -160,
        });
        ScrollTrigger.batch(below, {
          start: "top bottom",
          once: true,
          onEnter: (tiles) =>
            gsap.to(tiles, {
              rotationX: 0,
              y: 0,
              z: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,transformOrigin",
            }),
        });
      });
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
