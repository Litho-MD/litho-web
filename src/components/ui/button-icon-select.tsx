"use client";

import { useState } from "react";
import type { SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { DynamicIcon } from "./dynamic-icon";
import { Tooltip } from "./tooltip";

export interface ButtonIconSelectOption {
  value: string;
  icon: SharpIcon;
  text?: string;
  tooltip?: string;
}

export interface ButtonIconSelectProps {
  options: ButtonIconSelectOption[];
  onOptionChange?: (value: string) => void;
  selectedOption?: string;
  buttonClassName?: string;
}

export function ButtonIconSelect({
  options,
  onOptionChange,
  selectedOption,
  buttonClassName,
}: ButtonIconSelectProps) {
  const [uncontrolled, setUncontrolled] = useState<string>(
    selectedOption ?? options[0]?.value ?? "",
  );
  const activeValue = selectedOption ?? uncontrolled;

  const handleOptionChange = (value: string) => {
    setUncontrolled(value);
    onOptionChange?.(value);
  };

  return (
    <div className="flex space-x-1">
      {options.map(({ value, icon, text, tooltip }) => {
        const button = (
          <button
            type="button"
            key={value}
            className={twMerge(
              "flex h-9 cursor-pointer items-center justify-center rounded-none border text-sm outline-none transition-all duration-150",
              text ? "h-auto w-auto gap-2 px-3 py-1.5" : "w-9",
              activeValue === value
                ? "border-primary bg-primary/20 text-base-fg"
                : "border-transparent text-base-fg/70 hover:bg-base-fg/10 hover:text-base-fg",
              buttonClassName,
            )}
            onClick={() => handleOptionChange(value)}
          >
            <DynamicIcon icon={icon} />
            {text && (
              <span className="text-nowrap text-sm font-medium">{text}</span>
            )}
          </button>
        );

        return tooltip ? (
          <Tooltip
            key={value}
            content={tooltip}
            position="bottom"
            delay={300}
            closeOnClick
          >
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}
