"use client";

import { forwardRef } from "react";
import type { SharpIcon, SharpIconProps } from "@/components/icons/streamline-sharp";

export interface DynamicIconProps extends Omit<SharpIconProps, "ref"> {
  icon: SharpIcon;
}

export const DynamicIcon = forwardRef<SVGSVGElement, DynamicIconProps>(
  function DynamicIcon({ icon: IconComponent, ...props }, ref) {
    return <IconComponent ref={ref} {...props} />;
  },
);
