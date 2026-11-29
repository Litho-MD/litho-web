import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const ArrowUpRightIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="M7 17 17 7M8 7h9v9"/>
  </svg>
);
