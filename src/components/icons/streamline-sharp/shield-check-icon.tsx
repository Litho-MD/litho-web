import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const ShieldCheckIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="M2.5 3.5V17l9.5 5l9.5-5V3.5l-.494.148a10 10 0 0 1-8.42-1.258L12 2l-1.056.634a10 10 0 0 1-8.307.912z"/>
    <path fill="none" stroke="currentColor" d="m8.5 12 2.5 2.5 4.5-5.5"/>
  </svg>
);
