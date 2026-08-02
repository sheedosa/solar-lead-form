/* Paths transcribed verbatim from `project/Solar Lead Form.dc.html`. */

export function SunBadgeIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </svg>
  );
}

/**
 * Placeholder logomark for the header's brand slot. Deliberately generic: no
 * third-party utility mark may appear here (see COMPLIANCE.md). Replace this
 * element with an approved logo when one is supplied.
 */
export function BrandMarkIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.6" fill="currentColor" stroke="none" />
      <path d="M12 2.4v2.6M12 19v2.6M2.4 12H5M19 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2L16.9 7.1M7.1 16.9l-1.9 1.9" />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg width="13" height="8" viewBox="0 0 14 9" className="select-wrap__chevron" aria-hidden="true">
      <path d="M1 1l6 6 6-6" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="note__icon"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v5M12 7.5v.5" />
    </svg>
  );
}

export function NoShadeIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
    </svg>
  );
}

export function PartialShadeIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8.5 4.5V2.8M3.8 9.6H2M5 5.4L3.8 4.2M12 5.4l1.2-1.2" />
      <path d="M5.3 9.6a3.3 3.3 0 1 1 6.4-1.2" />
      <path d="M7 19h9.8a3.2 3.2 0 0 0 .4-6.4 5 5 0 0 0-9.6 1.3A2.6 2.6 0 0 0 7 19z" />
    </svg>
  );
}

export function HeavyShadeIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21v-4.2M12 16.8l-2.5-2.3M12 16.8l2.2-2" />
      <path d="M12 2.8a6.6 6.6 0 0 1 6.6 6.6c0 3.7-3 6.6-6.6 6.6s-6.6-2.9-6.6-6.6A6.6 6.6 0 0 1 12 2.8z" />
    </svg>
  );
}

export function CheckIcon({ size = 15, strokeWidth = '3.2' }: { size?: number; strokeWidth?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
