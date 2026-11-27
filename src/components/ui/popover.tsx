"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { twMerge } from "tailwind-merge";

export interface PopoverItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface PopoverMenuProps {
  position?: "top" | "bottom";
  align?: "start" | "center" | "end";
  triggerIcon?: ReactNode;
  triggerLabel?: ReactNode;
  buttonClassName?: string;
  panelClassName?: string;
  ariaLabel?: string;
  items?: PopoverItem[];
  children?: ReactNode | ((close: () => void) => ReactNode);
}

export function PopoverMenu({
  position = "bottom",
  align = "end",
  triggerIcon,
  triggerLabel,
  buttonClassName,
  panelClassName,
  ariaLabel,
  items,
  children,
}: PopoverMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  const alignClass =
    align === "start"
      ? "left-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "right-0";
  const verticalClass = position === "top" ? "bottom-full mb-2" : "top-full mt-2";

  return (
    <div ref={rootRef} className="relative inline-flex">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={twMerge(
          "inline-flex h-[34px] cursor-pointer items-center justify-center gap-2 rounded-[3px] border border-ui-controls-border bg-ui-controls px-3 text-sm font-medium text-base-fg transition-colors hover:border-base-fg/30 hover:bg-base-fg/10",
          open && "border-base-fg/35 bg-base-fg/10",
          buttonClassName,
        )}
      >
        {triggerIcon}
        {triggerLabel}
      </button>

      {open && (
        <div
          role="menu"
          className={twMerge(
            "absolute z-[90] rounded-[3px] border border-ui-panel-border bg-ui-panel text-base-fg shadow-2xl",
            verticalClass,
            alignClass,
            panelClassName,
          )}
        >
          {typeof children === "function"
            ? children(close)
            : children ??
              (items && (
                <div className="min-w-48 p-1.5">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => {
                        item.onClick?.();
                        close();
                      }}
                      className={twMerge(
                        "flex w-full cursor-pointer items-center gap-2 rounded-[3px] px-2.5 py-2 text-left text-sm transition-colors hover:bg-base-fg/10",
                        item.selected && "bg-base-fg/10 font-medium",
                        item.disabled && "pointer-events-none opacity-40",
                      )}
                    >
                      {item.icon}
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.description && (
                        <span className="font-mono text-[11px] text-base-fg/45">
                          {item.description}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
        </div>
      )}
    </div>
  );
}
