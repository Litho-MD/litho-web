import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const LoaderCircleIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path fill="none" stroke="currentColor" d="M12 12s-1.905 4.75-5.228 4.75A4.757 4.757 0 0 1 2.008 12a4.757 4.757 0 0 1 4.764-4.75C10.095 7.25 12 12 12 12Zm10.007 0a4.757 4.757 0 0 1-4.764 4.75C13.905 16.75 12 12 12 12s1.905-4.75 5.243-4.75A4.757 4.757 0 0 1 22.007 12Z"/>
  </svg>
);
