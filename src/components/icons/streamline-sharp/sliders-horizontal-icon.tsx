import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const SlidersHorizontalIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size ?? 24}
    height={size ?? 24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth ?? 1.5}
    {...props}
  >
    <path fill="none" stroke="currentColor" d="M1 12h6.5m9 0H23m-13 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8.5 4H23M2 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0M1 20h14.5m2.5 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0"/>
  </svg>
);
