"use client";

import { twMerge } from "tailwind-merge";

export interface FilterTabOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
  count?: number;
}

export interface FilterTabsProps<T extends string = string> {
  options: FilterTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function FilterTabs<T extends string = string>({
  options,
  value,
  onChange,
  className,
}: FilterTabsProps<T>) {
  return (
    <div
      className={twMerge(
        "flex gap-2 overflow-x-auto overflow-y-hidden",
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={value === opt.value}
          className={twMerge(
            "filter-tab cursor-pointer",
            value === opt.value && "active",
          )}
          disabled={opt.disabled}
          onClick={() => onChange(opt.value)}
        >
          <span>{opt.label}</span>
          {opt.count !== undefined && (
            <span className="ml-1.5 opacity-60">{opt.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
