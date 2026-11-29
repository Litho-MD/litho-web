"use client";

import type { SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { Button, NEUTRAL_BUTTON_HOVER_CLASSES } from "./button";
import { DynamicIcon } from "./dynamic-icon";

export interface ToggleButtonProps {
  isActive: boolean;
  icon?: SharpIcon;
  activeIcon?: SharpIcon;
  label?: string;
  onClick: () => void;
  className?: string;
  ariaLabel?: string;
}

export const ToggleButton = ({
  isActive,
  icon,
  activeIcon,
  label,
  onClick,
  className,
  ariaLabel,
}: ToggleButtonProps) => {
  const displayIcon = isActive && activeIcon ? activeIcon : icon;
  const hasLabel = Boolean(label);

  return (
    <Button
      aria-label={ariaLabel}
      aria-pressed={isActive}
      className={twMerge(
        "flex h-[34px] items-center justify-center rounded-[3px] border border-ui-controls-border bg-ui-controls py-0 font-sans text-sm font-medium normal-case tracking-normal text-base-fg transition-colors",
        hasLabel ? "px-3" : "w-[34px] p-0",
        isActive
          ? "border-base-fg/40 bg-base-fg/10 hover:border-base-fg/40 hover:bg-base-fg/15"
          : NEUTRAL_BUTTON_HOVER_CLASSES,
        className,
      )}
      variant="secondary"
      onClick={onClick}
    >
      <span className="flex items-center gap-2">
        {displayIcon && (
          <DynamicIcon
            icon={displayIcon}
            className={twMerge("text-base", hasLabel && "text-sm")}
          />
        )}
        {label && <span className="whitespace-nowrap">{label}</span>}
      </span>
    </Button>
  );
};
