import type { SharpIconProps } from "./types";

/** Streamline Sharp · CC BY 4.0 · via shadcn.io/icons/streamline-sharp */
export const GraduationCapIcon = ({ size, strokeWidth, ...props }: SharpIconProps) => (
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
    <path d="M12.955 4.88L3.909 8.8v.625l9.046 3.919L22 9.424V8.8z"/>
    <path d="m7.62 11.592l.009 3.912L12.954 18l5.334-2.496l-.001-3.912"/>
    <path strokeLinejoin="round" d="M3.91 15.335V10"/>
    <path d="m2 17.763l1.91-1.909l1.908 1.91v1.43l-1.909 1.91L2 19.194z"/>
    </g>
  </svg>
);
