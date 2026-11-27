"use client";

import { useId } from "react";
import { twMerge } from "tailwind-merge";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
  id,
}: SwitchProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;

  return (
    <div
      className={twMerge(
        "flex items-center justify-between gap-3",
        disabled && "opacity-50",
        className,
      )}
    >
      {(label || description) && (
        <label
          htmlFor={controlId}
          className={twMerge(
            "flex flex-col gap-0.5 select-none",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {label && (
            <span className="text-sm font-medium text-base-fg">{label}</span>
          )}
          {description && (
            <span className="text-xs text-base-fg/60">{description}</span>
          )}
        </label>
      )}
      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={twMerge(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-[3px] border transition-colors duration-150",
          checked
            ? "border-primary bg-primary"
            : "border-ui-controls-border bg-ui-controls hover:border-base-fg/30",
          disabled && "cursor-not-allowed",
        )}
      >
        <span
          className={twMerge(
            "inline-block h-3.5 w-3.5 rounded-[2px] transition-transform duration-150",
            checked
              ? "translate-x-[17px] bg-white"
              : "translate-x-[2px] bg-base-fg/70",
          )}
        />
      </button>
    </div>
  );
}
