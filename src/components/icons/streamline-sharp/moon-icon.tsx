import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const MoonIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <g fill="none" stroke="currentColor">
    <path d="M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0"/>
    <path d="M15.624 7.218a5.102 5.102 0 0 0 0 9.564a6 6 0 1 1 0-9.565Z"/>
    </g>
  </svg>
);
