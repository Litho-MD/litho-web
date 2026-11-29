import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const FileSearchIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M5.5 7H15m-9.5 4H12m4 10a4 4 0 1 0 0-8a4 4 0 0 0 0 8Zm5.5 1.5l-2.671-2.672"/>
    <path d="M20 11.643V2H2v20h8.875"/>
    </g>
  </svg>
);
