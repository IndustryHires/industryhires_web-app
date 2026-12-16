/**
 * Custom Foundry Ledger architectural SVG workflow diagrams.
 * Uses only approved light-surface linework (#23272A, #B66A43, #858B88, #DFDBD2).
 */
export function ScreeningProcessDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-elevated p-4 sm:p-6">
      {/* Desktop / Tablet horizontal blueprint (md+) */}
      <svg
        viewBox="0 0 1120 184"
        fill="none"
        aria-hidden="true"
        className="hidden h-auto w-full md:block"
      >
        {/* Connecting flow rails */}
        <line x1="274" y1="92" x2="394" y2="92" stroke="#23272A" strokeWidth="1.5" />
        <path d="M386 86 L396 92 L386 98" stroke="#23272A" strokeWidth="1.5" fill="none" />
        <line x1="726" y1="92" x2="846" y2="92" stroke="#924A25" strokeWidth="1.8" />
        <path d="M838 86 L848 92 L838 98" stroke="#924A25" strokeWidth="1.8" fill="none" />

        {/* Gate 01 */}
        <rect x="14" y="26" width="260" height="132" rx="8" fill="#FAF9F6" stroke="#DFDBD2" strokeWidth="1.5" />
        <rect x="14" y="26" width="6" height="132" rx="2" fill="#23272A" />
        <text x="38" y="56" fontFamily="ui-monospace, monospace" fontSize="11" fill="#924A25" letterSpacing="1">GATE 01 · SUBMISSION</text>
        <text x="38" y="84" fontFamily="system-ui, sans-serif" fontSize="15" fontWeight="600" fill="#23272A">Consent &amp; READY Resume</text>
        <text x="38" y="108" fontFamily="system-ui, sans-serif" fontSize="12" fill="#585F5D">v1.0 sharing consent recorded</text>
        <text x="38" y="128" fontFamily="system-ui, sans-serif" fontSize="12" fill="#585F5D">Immutable resume snapshot</text>

        {/* Gate 02 (Precision Copper Keystone) */}
        <rect x="398" y="20" width="328" height="144" rx="8" fill="#FAF9F6" stroke="#B66A43" strokeWidth="1.8" />
        <rect x="398" y="20" width="328" height="6" rx="2" fill="#B66A43" />
        <text x="422" y="54" fontFamily="ui-monospace, monospace" fontSize="11" fill="#924A25" letterSpacing="1">GATE 02 · INDUSTRYHIRES OPS DESK</text>
        <text x="422" y="84" fontFamily="system-ui, sans-serif" fontSize="15" fontWeight="600" fill="#23272A">Structured Operations Review</text>
        <text x="422" y="108" fontFamily="system-ui, sans-serif" fontSize="12" fill="#585F5D">Plant experience, notice period &amp; fit rubric</text>
        <text x="422" y="128" fontFamily="system-ui, sans-serif" fontSize="12" fill="#7E4E11">Private internal notes strictly isolated</text>
        <text x="422" y="148" fontFamily="ui-monospace, monospace" fontSize="10.5" fill="#585F5D">EMPLOYER API ACCESS: 404 BEFORE RELEASE</text>

        {/* Gate 03 */}
        <rect x="850" y="26" width="256" height="132" rx="8" fill="#FAF9F6" stroke="#245A45" strokeWidth="1.5" />
        <rect x="850" y="26" width="6" height="132" rx="2" fill="#245A45" />
        <text x="874" y="56" fontFamily="ui-monospace, monospace" fontSize="11" fill="#245A45" letterSpacing="1">GATE 03 · EMPLOYER DESK</text>
        <text x="874" y="84" fontFamily="system-ui, sans-serif" fontSize="15" fontWeight="600" fill="#23272A">Explicit Shortlist Release</text>
        <text x="874" y="108" fontFamily="system-ui, sans-serif" fontSize="12" fill="#585F5D">Summary + 120s signed resume</text>
        <text x="874" y="128" fontFamily="system-ui, sans-serif" fontSize="12" fill="#585F5D">Audit-logged &amp; interview-ready</text>
      </svg>

      {/* Mobile vertical schematic (< md) */}
      <svg
        viewBox="0 0 340 276"
        fill="none"
        aria-hidden="true"
        className="h-auto w-full md:hidden"
      >
        <rect x="8" y="8" width="324" height="72" rx="6" fill="#FAF9F6" stroke="#DFDBD2" strokeWidth="1.4" />
        <rect x="8" y="8" width="5" height="72" rx="2" fill="#23272A" />
        <text x="24" y="30" fontFamily="ui-monospace, monospace" fontSize="10" fill="#924A25">01 · SUBMISSION GATE</text>
        <text x="24" y="50" fontFamily="system-ui, sans-serif" fontSize="13.5" fontWeight="600" fill="#23272A">Consent (v1.0) &amp; READY Resume</text>
        <text x="24" y="68" fontFamily="system-ui, sans-serif" fontSize="11" fill="#585F5D">Immutable resume snapshot attached</text>

        <line x1="170" y1="80" x2="170" y2="100" stroke="#23272A" strokeWidth="1.5" />
        <path d="M165 94 L170 101 L175 94" stroke="#23272A" strokeWidth="1.5" fill="none" />

        <rect x="8" y="102" width="324" height="76" rx="6" fill="#FAF9F6" stroke="#B66A43" strokeWidth="1.6" />
        <rect x="8" y="102" width="5" height="76" rx="2" fill="#B66A43" />
        <text x="24" y="124" fontFamily="ui-monospace, monospace" fontSize="10" fill="#924A25">02 · OPERATIONS DESK</text>
        <text x="24" y="144" fontFamily="system-ui, sans-serif" fontSize="13.5" fontWeight="600" fill="#23272A">Structured Admin Review</text>
        <text x="24" y="162" fontFamily="system-ui, sans-serif" fontSize="11" fill="#585F5D">Employer sees 404 until explicit release</text>

        <line x1="170" y1="178" x2="170" y2="198" stroke="#924A25" strokeWidth="1.6" />
        <path d="M165 192 L170 199 L175 192" stroke="#924A25" strokeWidth="1.6" fill="none" />

        <rect x="8" y="200" width="324" height="68" rx="6" fill="#FAF9F6" stroke="#245A45" strokeWidth="1.4" />
        <rect x="8" y="200" width="5" height="68" rx="2" fill="#245A45" />
        <text x="24" y="222" fontFamily="ui-monospace, monospace" fontSize="10" fill="#245A45">03 · VERIFIED EMPLOYER</text>
        <text x="24" y="242" fontFamily="system-ui, sans-serif" fontSize="13.5" fontWeight="600" fill="#23272A">Released Shortlist &amp; Interviews</text>
        <text x="24" y="258" fontFamily="system-ui, sans-serif" fontSize="11" fill="#585F5D">120s signed resume links · audit logged</text>
      </svg>
    </div>
  );
}

export function VerificationWorkflowDiagram() {
  return (
    <svg
      viewBox="0 0 440 176"
      fill="none"
      role="img"
      aria-label="Diagram showing organization verification, job moderation, resume quarantine, and release isolation between admin screening and employers."
      className="h-auto w-full rounded-lg border border-border-strong/50 bg-surface p-2"
    >
      {/* Left: Verification Stack */}
      <rect x="14" y="16" width="176" height="40" rx="5" fill="#FAF9F6" stroke="#23272A" strokeWidth="1.3" />
      <text x="26" y="33" fontFamily="ui-monospace, monospace" fontSize="9.5" fill="#924A25">01 · ORG DOCS</text>
      <text x="26" y="48" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#23272A">Verified Company / Agency</text>

      <rect x="14" y="68" width="176" height="40" rx="5" fill="#FAF9F6" stroke="#23272A" strokeWidth="1.3" />
      <text x="26" y="85" fontFamily="ui-monospace, monospace" fontSize="9.5" fill="#924A25">02 · MODERATION</text>
      <text x="26" y="100" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#23272A">Job Approval Gate</text>

      <rect x="14" y="120" width="176" height="40" rx="5" fill="#FAF9F6" stroke="#23272A" strokeWidth="1.3" />
      <text x="26" y="137" fontFamily="ui-monospace, monospace" fontSize="9.5" fill="#924A25">03 · FILE CHECKS</text>
      <text x="26" y="152" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#23272A">Quarantine &amp; Signed URL</text>

      {/* Center Raw Copper Firewall */}
      <line x1="220" y1="16" x2="220" y2="160" stroke="#B66A43" strokeWidth="2.5" strokeDasharray="5 4" />
      <rect x="200" y="72" width="40" height="32" rx="4" fill="#23272A" />
      <text x="220" y="92" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="9.5" fill="#E29872">GATE</text>

      {/* Right: Isolation Zones */}
      <rect x="256" y="22" width="170" height="58" rx="5" fill="#E5E1D8" stroke="#7E4E11" strokeWidth="1.4" />
      <text x="268" y="42" fontFamily="ui-monospace, monospace" fontSize="9" fill="#7E4E11">ADMIN-ONLY ZONE</text>
      <text x="268" y="60" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#23272A">Private Notes Isolated</text>

      <rect x="256" y="96" width="170" height="58" rx="5" fill="#FFFFFF" stroke="#245A45" strokeWidth="1.4" />
      <text x="268" y="116" fontFamily="ui-monospace, monospace" fontSize="9" fill="#245A45">RELEASED DESK</text>
      <text x="268" y="134" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#23272A">Employer Summary Only</text>
    </svg>
  );
}
