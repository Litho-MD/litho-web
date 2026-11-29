import type { CSSProperties } from "react";
import { twMerge } from "tailwind-merge";

/**
 * Hard-edged 3-tier Litho chisel mark rendered in `currentColor`
 * (with optional accent block on tier 1) so it adapts cleanly to light/dark themes.
 */
export function LithoMark({
  className,
  style,
  accentTop = false,
}: {
  className?: string;
  style?: CSSProperties;
  accentTop?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 280 312"
      fill="currentColor"
      aria-hidden="true"
      className={twMerge("inline-block shrink-0", className)}
      style={style}
    >
      {/* Tier 1: CommonMark registration ink block */}
      <rect
        x="16"
        y="16"
        width="86"
        height="80"
        fill={accentTop ? "var(--accent)" : "currentColor"}
      />
      {/* Tier 2: Technical extensions slab */}
      <rect x="16" y="114" width="86" height="80" />
      {/* Tier 3: Declarative template base slab with 45-degree chiseled page bevel */}
      <path d="M 16 212 H 220 L 262 254 V 294 H 16 Z" />
    </svg>
  );
}
