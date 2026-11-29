import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const GitBranchIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M10 3h4v4h-4zm0 14h4v4h-4zm-8 0h4v4H2zm16 0h4v4h-4zM12 7v10"/>
    <path d="M4 17v-5h16v5"/>
    </g>
  </svg>
);
