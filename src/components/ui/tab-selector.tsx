"use client";

import type { SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { DynamicIcon } from "./dynamic-icon";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: SharpIcon;
  disabled?: boolean;
}

export interface TabSelectorProps<T extends string = string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  className?: string;
  orientation?: "horizontal" | "vertical";
}

export function TabSelector<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className,
  orientation = "horizontal",
}: TabSelectorProps<T>) {
  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      className={twMerge(
        orientation === "vertical"
          ? "flex flex-col gap-1"
          : "inline-flex items-center gap-1 rounded-[3px] border border-ui-panel-border bg-ui-sunken p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={twMerge(
              "inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150",
              orientation === "vertical" && "w-full justify-start",
              active
                ? "bg-ui-ink text-ui-panel"
                : "text-base-fg/65 hover:bg-base-fg/[0.07] hover:text-base-fg",
              tab.disabled && "cursor-not-allowed opacity-40",
            )}
          >
            {tab.icon && <DynamicIcon icon={tab.icon} className="text-xs" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
