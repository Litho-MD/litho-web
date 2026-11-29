import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const PenToolIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="m4 9l8-2l5 5l-2 8l-13 2z"/>
    <path d="M14.5 2L12 7l5 5l5-2.5zM8 13l3 3m-9 6l7.5-7.5"/>
    </g>
  </svg>
);
