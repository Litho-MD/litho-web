import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const CheckIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="m1.5 12.5l7 7l14-14"/>
  </svg>
);
