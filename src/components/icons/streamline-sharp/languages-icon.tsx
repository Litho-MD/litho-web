import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const LanguagesIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M8 1v3M1 4h14M4 4v.547a8 8 0 0 0 3.14 6.355l3.86 2.95"/>
    <path d="M12 4v.547a8 8 0 0 1-3.14 6.355L3.5 15m8.5 8l3.6-11h1.8L21 23m-7.8-3.563h6.6"/>
    </g>
  </svg>
);
