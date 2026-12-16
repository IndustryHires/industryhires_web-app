import Link from "next/link";
import { cn } from "@/lib/cn";

/** The "H" gate mark in public-site colours. Dashboards use BrandMark instead. */
export function SiteLogo({ className, ink = false }: { className?: string; ink?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex min-h-11 items-center gap-2.5", className)}>
      <svg width="34" height="34" viewBox="0 0 28 28" aria-hidden="true" className="shrink-0">
        <rect width="28" height="28" rx="2" fill="#FFC20E" />
        <rect x="5.5" y="5" width="5" height="18" fill="#111111" />
        <rect x="17.5" y="5" width="5" height="18" fill="#111111" />
        <rect x="10.5" y="11.5" width="7" height="5" fill="#0B4EA2" />
      </svg>
      <span
        translate="no"
        className={cn("font-display text-[1.625rem] leading-none max-[379px]:text-[1.375rem]", ink ? "text-(--ink)" : "text-white")}
      >
        IndustryHires
      </span>
    </Link>
  );
}
