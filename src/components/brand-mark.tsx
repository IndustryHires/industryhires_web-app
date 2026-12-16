import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Precision Gate combination mark: two Deep Basalt monoliths bridged by a
 * central Raw Copper keystone representing the controlled screening gate.
 */
export function PrecisionGateIcon({
  inverted = false,
  size = 26,
  className,
}: {
  inverted?: boolean;
  size?: number;
  className?: string;
}) {
  const monolith = inverted ? "#F2EFE9" : "#23272A";
  const keystone = inverted ? "#E29872" : "#B66A43";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="5"
        stroke={inverted ? "rgba(242,239,233,0.22)" : "#DFDBD2"}
        strokeWidth="1.25"
        fill={inverted ? "rgba(255,255,255,0.04)" : "#FAF9F6"}
      />
      {/* Left monolith */}
      <rect x="6.5" y="6.5" width="4" height="15" rx="1" fill={monolith} />
      {/* Right monolith */}
      <rect x="17.5" y="6.5" width="4" height="15" rx="1" fill={monolith} />
      {/* Precision Gate Raw Copper keystone */}
      <rect x="10.5" y="12" width="7" height="4" rx="0.75" fill={keystone} />
    </svg>
  );
}

export function BrandMark({
  href = "/",
  inverted = false,
  subtitle,
  compact = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PrecisionGateIcon inverted={inverted} size={compact ? 24 : 28} />
      <span className="min-w-0 leading-none">
        <span
          translate="no"
          className={cn(
            "block font-sans font-semibold tracking-[-0.02em]",
            compact ? "text-sm" : "text-[15px]",
            inverted ? "text-[#F2EFE9]" : "text-text",
          )}
        >
          IndustryHires
        </span>
        {subtitle && (
          <span
            className={cn(
              "mt-0.5 block text-[11px] font-medium",
              inverted
                ? "font-mono-code uppercase tracking-wider text-[#B4BAB6]"
                : "text-muted-fg",
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {content}
    </Link>
  );
}
