"use client";

import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Tooltip } from "./tooltip";

export interface MenuIconItem {
  id: string;
  label: string;
  icon: ReactNode;
  description?: string;
  large?: boolean;
  disabled?: boolean;
  tooltipContent?: ReactNode;
  tooltipInteractive?: boolean;
  tooltipPosition?: "top" | "bottom" | "left" | "right";
}

export interface MenuIconSelectorProps {
  menuItems: MenuIconItem[];
  activeMenu: string;
  onMenuChange: (id: string) => void;
  disabled?: boolean;
  className?: string;
}

export function MenuIconSelector({
  menuItems,
  activeMenu,
  onMenuChange,
  disabled = false,
  className,
}: MenuIconSelectorProps) {
  return (
    <div
      role="tablist"
      aria-label="Workspace switcher"
      className={twMerge(
        "inline-flex items-center gap-0.5 rounded-[3px] border border-ui-panel-border bg-ui-sunken p-0.5",
        className,
      )}
    >
      {menuItems.map((item) => {
        const isActive = item.id === activeMenu;
        const isDisabled = disabled || item.disabled;

        const tooltipNode = item.tooltipContent ?? (
          <div className={item.large ? "w-48 space-y-1 p-0.5" : undefined}>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg">
              {item.label}
            </div>
            {item.description && (
              <div className="font-sans text-[11px] font-normal normal-case tracking-normal text-base-fg/60">
                {item.description}
              </div>
            )}
          </div>
        );

        return (
          <Tooltip
            key={item.id}
            content={tooltipNode}
            position={item.tooltipPosition ?? "bottom"}
            align="start"
            interactive={Boolean(item.tooltipInteractive)}
            delay={item.tooltipInteractive ? 120 : 250}
            panelClassName={
              item.tooltipInteractive
                ? "p-3 bg-ui-panel border-ui-panel-border"
                : item.large
                  ? "whitespace-normal px-2.5 py-2"
                  : undefined
            }
          >
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={item.label}
              disabled={isDisabled}
              onClick={() => !isDisabled && onMenuChange(item.id)}
              className={twMerge(
                "flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-sm transition-colors duration-150",
                isActive
                  ? "bg-ui-ink text-ui-panel"
                  : "text-base-fg/65 hover:bg-base-fg/10 hover:text-base-fg",
                isDisabled && "cursor-not-allowed opacity-40",
              )}
            >
              {item.icon}
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
