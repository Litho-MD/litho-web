"use client";

import { forwardRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

export interface DynamicIconProps extends Omit<LucideProps, "ref"> {
  icon: LucideIcon;
}

export const DynamicIcon = forwardRef<SVGSVGElement, DynamicIconProps>(
  function DynamicIcon({ icon: IconComponent, ...props }, ref) {
    return <IconComponent ref={ref} {...props} />;
  },
);
