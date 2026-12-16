"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Scroll and pointer movement for the bento grids. The markup inside is server-rendered and complete
 * without this. The tilted opening pose lives in home.css as --t, so it never flashes on load.
 */
export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const [plane] = q<HTMLElement>("[data-plane]");
      const [stage] = q<HTMLElement>(".plane-stage");
      const [search] = q<HTMLElement>(".intro .search");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The plane lies flat exactly when the grid fills the screen.
        gsap.fromTo(
          plane,
          { "--t": 1 },
          {
            "--t": 0,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: 0,
              end: () => `top ${Math.round(window.innerHeight * 0.06)}px`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        // Photos sit a little deeper than their frames.
        q<HTMLElement>("[data-rise-grid] [data-photo]").forEach((photo) => {
          gsap.fromTo(
            photo,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: photo.closest("[data-rise-grid]"), scrub: true },
            },
          );
        });
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        // The search bar clears out before the grid arrives underneath it.
        gsap.to(search, {
          opacity: 0,
          pointerEvents: "none",
          ease: "none",
          scrollTrigger: {
            start: () => window.innerHeight * 0.06,
            end: () => window.innerHeight * 0.26,
            scrub: true,
          },
        });

        // Later grids rise out of depth, tile by tile, then stay put.
        q<HTMLElement>("[data-rise-grid]").forEach((grid) => {
          gsap.fromTo(
            gsap.utils.toArray<HTMLElement>("[data-tile]", grid),
            {
              transformPerspective: 1400,
              rotationX: -38,
              y: 220,
              z: (i: number) => -260 - i * 60,
              transformOrigin: "50% 100%",
            },
            {
              rotationX: 0,
              y: 0,
              z: 0,
              ease: "power2.out",
              stagger: 0.12,
              scrollTrigger: { trigger: grid, start: "top bottom", end: "top 22%", scrub: true },
            },
          );
        });
      });

      mm.add(
        "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Tiles lean a few degrees toward the pointer.
          const cleanups = q<HTMLElement>("[data-tile-body]").map((body) => {
            gsap.set(body, { transformPerspective: 1100 });
            const rx = gsap.quickTo(body, "rotationX", { duration: 0.5, ease: "power3" });
            const ry = gsap.quickTo(body, "rotationY", { duration: 0.5, ease: "power3" });
            const leave = () => {
              rx(0);
              ry(0);
            };
            const inPlane = plane.contains(body);
            const move = (e: PointerEvent) => {
              // While the plane is still tilted, its tiles only follow the scroll.
              if (inPlane && Number(gsap.getProperty(plane, "--t")) > 0) return leave();
              const box = body.getBoundingClientRect();
              ry(((e.clientX - box.left) / box.width - 0.5) * 7);
              rx(((e.clientY - box.top) / box.height - 0.5) * -7);
            };
            body.addEventListener("pointermove", move);
            body.addEventListener("pointerleave", leave);
            return () => {
              body.removeEventListener("pointermove", move);
              body.removeEventListener("pointerleave", leave);
            };
          });
          return () => cleanups.forEach((cleanup) => cleanup());
        },
      );

      let live = true;
      document.fonts.ready.then(() => {
        if (live) ScrollTrigger.refresh();
      });
      return () => {
        live = false;
      };
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
