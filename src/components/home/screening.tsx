"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { FlangeMessage } from "@/components/home/flange.worker";
import joint from "../../../public/images/plant/joint.webp";

const steps = [
  {
    title: "1. You Apply",
    body: "Choose your resume and apply for a job.",
  },
  {
    title: "2. We Screen",
    body: "Our AI and team review your profile and verify key details through a screening call.",
  },
  {
    title: "3. We Connect",
    body: "Suitable profiles are shared with the employer or recruitment agency for interview consideration.",
  },
];

const WIDE = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * A steel pipe joint closes as you scroll: your half, our check as the gasket, the employer's half.
 * The still picture is a render of the same model. It stays for phones, reduced motion, no WebGL
 * and no JavaScript, so the 3D code is only downloaded where it will be used.
 */
export function Screening() {
  const root = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const send = useRef<((message: FlangeMessage, transfer?: Transferable[]) => void) | null>(null);
  const progress = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(WIDE, () => {
        const section = root.current!;
        const items = gsap.utils.toArray<HTMLElement>("[data-step]", section);
        const bars = gsap.utils.toArray<HTMLElement>("[data-step-bar]", section);
        section.dataset.live = "";
        ScrollTrigger.create({
          trigger: section,
          start: "top 40%",
          end: "bottom bottom",
          onUpdate: ({ progress: p }) => {
            progress.current = p;
            send.current?.({ type: "progress", value: p });
            const at = Math.min(1, Math.max(0, (p - 0.12) / 0.82)) * steps.length;
            items.forEach((item, i) => {
              item.toggleAttribute("data-on", at > i);
              bars[i].style.transform = `scaleX(${Math.min(1, Math.max(0, at - i))})`;
            });
          },
        });
        return () => {
          delete section.dataset.live;
          items.forEach((item) => item.removeAttribute("data-on"));
          bars.forEach((bar) => bar.style.removeProperty("transform"));
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const section = root.current;
    const box = holder.current;
    if (!section || !box || !("OffscreenCanvas" in window)) return;
    const wide = window.matchMedia(WIDE);
    let worker: Worker | undefined;
    let canvas: HTMLCanvasElement | undefined;

    const size = () => ({
      width: box.clientWidth,
      height: box.clientHeight,
      pixelRatio: window.devicePixelRatio,
    });
    const onPointer = (e: PointerEvent) =>
      send.current?.({
        type: "pointer",
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    const resize = new ResizeObserver(() => send.current?.({ type: "resize", size: size() }));

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !wide.matches) return;
        near.disconnect();
        worker = new Worker(new URL("./flange.worker.ts", import.meta.url), { type: "module" });
        send.current = (message, transfer = []) => worker?.postMessage(message, transfer);
        // Only swapped in once it is ready. If WebGL is missing, the still picture stays.
        worker.onmessage = () => {
          section.dataset.model = "";
        };
        // A canvas can be handed over only once, so each start gets a new one.
        canvas = document.createElement("canvas");
        box.append(canvas);
        const offscreen = canvas.transferControlToOffscreen();
        send.current({ type: "start", canvas: offscreen, size: size() }, [offscreen]);
        send.current({ type: "progress", value: progress.current });
        resize.observe(box);
        section.addEventListener("pointermove", onPointer, { passive: true });
      },
      { rootMargin: "50% 0px" },
    );
    near.observe(section);

    return () => {
      near.disconnect();
      resize.disconnect();
      section.removeEventListener("pointermove", onPointer);
      worker?.terminate();
      canvas?.remove();
      send.current = null;
      delete section.dataset.model;
    };
  }, []);

  return (
    <section ref={root} className="screening" aria-labelledby="screening-title">
      <div className="screening-stage on-dark">
        <h2 id="screening-title" className="display section-title screening-title">
          Checked Before You Connect
        </h2>
        <div ref={holder} className="screening-model" aria-hidden="true">
          <Image src={joint} alt="" fill sizes="100vw" className="screening-still" />
        </div>
        <ol className="steps">
          {steps.map((step) => (
            <li key={step.title} className="step" data-step>
              <span className="step-track" aria-hidden="true">
                <span data-step-bar />
              </span>
              <h3 className="display">{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-screening-works" className="button button-white screening-link">
          See every step
        </Link>
      </div>
    </section>
  );
}
