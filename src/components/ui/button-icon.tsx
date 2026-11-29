"use client";

import type { SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { DynamicIcon, type DynamicIconProps } from "./dynamic-icon";

export interface ButtonIconProps extends Omit<DynamicIconProps, "onClick"> {
  icon: SharpIcon;
  onClick?: () => void;
  className?: string;
  bgFill?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}

export const ButtonIcon = ({
  icon,
  size,
  onClick,
  className: propsClassName,
  bgFill = false,
  disabled,
  ariaLabel,
  title,
  ...rest
}: ButtonIconProps) => {
  const className = twMerge(
    "box-content flex h-8 w-8 cursor-pointer items-center justify-center rounded-none transition-colors duration-150",
    bgFill
      ? "bg-ui-controls hover:bg-ui-controls/75"
      : "bg-transparent hover:bg-base-fg/10",
    disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
    propsClassName,
  );

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
    >
      <DynamicIcon icon={icon} size={size} {...rest} />
    </button>
  );
};
