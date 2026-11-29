import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const CookieIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0"/>
    <path fill="none" stroke="currentColor" d="M8 8v.5m4-2v.5m4 3v.5M7 14v.5m6 2v.5"/>
  </svg>
);
