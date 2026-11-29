import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const RouteIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="M5 22a3 3 0 1 0 0-6h8a4 4 0 0 0 0-8H7"/>
    <path fill="none" stroke="currentColor" d="M5 2v6m0-6a3 3 0 0 1 3 3M19 5a3 3 0 1 0-6 0a3 3 0 0 0 6 0"/>
  </svg>
);
