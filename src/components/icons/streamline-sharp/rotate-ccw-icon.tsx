import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const RotateCcwIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <g transform="scale(-1 1) translate(-24 0)">
    <g fill="none" stroke="currentColor">
    <path d="M19.5 1.5v4h-4"/>
    <path d="M19.5 5.385A9.98 9.98 0 0 0 12 2C6.477 2 2 6.477 2 12a10 10 0 0 0 5.324 8.842m2.032.805c.843.23 1.729.353 2.644.353c1.3 0 2.544-.248 3.684-.7m1.586-.8a10.05 10.05 0 0 0 3.35-3.428M22 12a10 10 0 0 1-.577 3.356"/>
    </g>
    </g>
  </svg>
);
