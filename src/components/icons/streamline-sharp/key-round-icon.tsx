import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const KeyRoundIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M6 12h5v5l-3.5 3.5l-5-5zm5 0l8-8l3.5 3.5M16 7l3.5 3.5m-6.67-4.954l-.707-.707a7 7 0 0 0-9.9 0l-.707.707"/>
    <path d="m10.709 7.667l-.566-.566a4.2 4.2 0 0 0-5.94 0l-.565.566"/>
    </g>
  </svg>
);
