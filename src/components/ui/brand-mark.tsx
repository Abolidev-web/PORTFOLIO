import { useId } from "react";
import { cx } from "@/lib/utils";

export function BrandMark({ className, compact = false }: { className?: string; compact?: boolean }) {
  const gradientId = `syed-mark-${useId().replace(/:/g, "")}`;

  return (
    <span className={cx("brand-lockup", compact && "brand-lockup-compact", className)}>
      <svg className="brand-symbol" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${gradientId})`} />
        <path
          d="M25.8 12.5H16.9c-2.6 0-4.4 1.5-4.4 3.8 0 2.6 2 3.6 5.1 4.2l5 .9c1.5.3 2.2.9 2.2 2 0 1.3-1.1 2.1-3 2.1h-9.6"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M27.5 25.5v3" stroke="#8AD4FF" strokeWidth="2.5" strokeLinecap="round" />
        <defs>
          <linearGradient id={gradientId} x1="4" y1="3" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#176BFF" />
            <stop offset="1" stopColor="#0B3FA6" />
          </linearGradient>
        </defs>
      </svg>
      {!compact && (
        <span className="brand-wordmark" dir="ltr">
          <strong>SYED</strong>
          <small>ABOLFAZL</small>
        </span>
      )}
    </span>
  );
}
