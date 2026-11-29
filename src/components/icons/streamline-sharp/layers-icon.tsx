import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const LayersIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M12 2L3 7l9 5l9-5z"/>
    <path d="M2 11.545L12 17l10-5.455"/>
    <path d="M22 16.545L12 22L2 16.545"/>
    </g>
  </svg>
);
