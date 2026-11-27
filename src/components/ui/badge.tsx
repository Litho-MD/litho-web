"use client";

import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type AppBadgeTone = "NEW" | "BEST" | "SOON" | "BETA" | "LIVE";

export function getBadgeStyles(badge?: string) {
  switch (badge) {
    case "NEW":
      return "border-purple-400/40 text-purple-400";
    case "BEST":
    case "LIVE":
      return "border-primary/40 text-ui-accent-ink";
    case "SOON":
      return "border-base-fg/20 text-base-fg/50";
    case "BETA":
      return "border-amber-400/40 text-amber-400";
    default:
      return "";
  }
}

export interface BadgeProps {
  label: string;
  tone?: AppBadgeTone;
  className?: string;
  icon?: ReactNode;
}

export const Badge = ({ label, tone, className, icon }: BadgeProps) => {
  return (
    <span
      className={twMerge(
        "inline-flex shrink-0 items-center gap-1 rounded-none border border-ui-controls-border bg-ui-badge px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.1em]",
        tone && getBadgeStyles(tone),
        className,
      )}
    >
      {icon}
      {label}
    </span>
  );
};
