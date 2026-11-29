"use client";

import { XIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";

export interface CloseButtonProps {
  onClick: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

export const CloseButton = ({
  onClick,
  className,
  size = "md",
  ariaLabel = "Close",
}: CloseButtonProps) => {
  const sizeClasses = {
    sm: "h-5 w-5 text-xs",
    md: "h-7 w-7 text-sm",
    lg: "h-9 w-9 text-lg",
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={twMerge(
        "flex cursor-pointer items-center justify-center rounded-none bg-ui-badge text-base-fg/60 transition-colors hover:bg-ui-ink hover:text-ui-panel",
        sizeClasses[size],
        className,
      )}
    >
      <XIcon />
    </button>
  );
};

export default CloseButton;
