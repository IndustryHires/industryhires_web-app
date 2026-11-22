export function ScreenedStamp({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      aria-hidden
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="80"
        cy="80"
        r="72"
        stroke="currentColor"
        strokeWidth="4"
        strokeDasharray="6 5"
        opacity="0.9"
      />
      <circle cx="80" cy="80" r="58" stroke="currentColor" strokeWidth="3" />
      <text
        x="80"
        y="76"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display), sans-serif" }}
        fontSize="22"
        fontWeight="800"
        letterSpacing="0.08em"
      >
        SCREENED
      </text>
      <text
        x="80"
        y="98"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-body), sans-serif" }}
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.14em"
      >
        BY INDUSTRYHIRES
      </text>
    </svg>
  );
}
