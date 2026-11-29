"use client";

import { ChevronDownIcon } from "@/components/icons/streamline-sharp";
import type { SelectHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: SelectOption[];
  wrapperClassName?: string;
}

export function Select({
  options,
  className,
  wrapperClassName,
  ...props
}: SelectProps) {
  return (
    <div className={twMerge("relative inline-flex w-full", wrapperClassName)}>
      <select
        className={twMerge(
          "h-9 w-full cursor-pointer appearance-none rounded-[3px] border border-ui-controls-border bg-ui-controls pl-3 pr-8 text-sm text-base-fg transition-colors hover:border-base-fg/25 focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            disabled={opt.disabled}
            className="bg-ui-panel text-base-fg"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-base-fg/55"
      />
    </div>
  );
}
