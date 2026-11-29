import type { ComponentType, SVGProps } from "react";

export interface SharpIconProps extends SVGProps<SVGSVGElement> {
  /** Convenience alias for width and height. Defaults to 24. */
  size?: number | string;
}

export type SharpIcon = ComponentType<SharpIconProps>;
