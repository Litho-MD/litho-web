import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const HashIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="m9.5 1l-4 22m13-22l-4 22M23 7.5H3m18 9H1"/>
  </svg>
);
