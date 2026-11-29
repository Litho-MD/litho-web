import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const BookOpenIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M4 2h18v20H4zM1 6h6m-6 6h6m-6 6h6"/>
    <path d="M10 6h8v4h-8z"/>
    </g>
  </svg>
);
