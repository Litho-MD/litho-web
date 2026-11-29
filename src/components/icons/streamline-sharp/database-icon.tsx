import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const DatabaseIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M22 5.5C22 7.433 17.523 9 12 9S2 7.433 2 5.5S6.477 2 12 2s10 1.567 10 3.5Zm0 6c0 1.933-4.477 3.5-10 3.5S2 13.433 2 11.5"/>
    <path d="M22 5.5V18c0 1.933-4.477 3.5-10 3.5S2 19.933 2 18V5.5"/>
    </g>
  </svg>
);
