"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { twMerge } from "tailwind-merge";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  delay?: number;
  interactive?: boolean;
  disabled?: boolean;
  closeOnClick?: boolean;
  className?: string;
  panelClassName?: string;
}

const POSITION_CLASSES: Record<
  NonNullable<TooltipProps["position"]>,
  Record<NonNullable<TooltipProps["align"]>, string>
> = {
  bottom: {
    start: "top-full left-0 pt-2",
    center: "top-full left-1/2 -translate-x-1/2 pt-2",
    end: "top-full right-0 pt-2",
  },
  top: {
    start: "bottom-full left-0 pb-2",
    center: "bottom-full left-1/2 -translate-x-1/2 pb-2",
    end: "bottom-full right-0 pb-2",
  },
  right: {
    start: "left-full top-0 pl-2",
    center: "left-full top-1/2 -translate-y-1/2 pl-2",
    end: "left-full bottom-0 pl-2",
  },
  left: {
    start: "right-full top-0 pr-2",
    center: "right-full top-1/2 -translate-y-1/2 pr-2",
    end: "right-full bottom-0 pr-2",
  },
};

export function Tooltip({
  content,
  children,
  position = "bottom",
  align = "center",
  delay = 180,
  interactive = false,
  disabled = false,
  closeOnClick = false,
  className,
  panelClassName,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  const handleOpen = () => {
    if (disabled) return;
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (delay <= 0) {
      setOpen(true);
      return;
    }
    openTimer.current = setTimeout(() => setOpen(true), delay);
  };

  const handleClose = () => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (interactive) {
      closeTimer.current = setTimeout(() => setOpen(false), 120);
    } else {
      setOpen(false);
    }
  };

  return (
    <div
      className={twMerge("relative inline-flex", className)}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          handleClose();
        }
      }}
      onClick={() => {
        if (closeOnClick) {
          clearTimers();
          setOpen(false);
        }
      }}
    >
      {children}
      {open && !disabled && content && (
        <div
          role="tooltip"
          onMouseEnter={interactive ? handleOpen : undefined}
          onMouseLeave={interactive ? handleClose : undefined}
          className={twMerge(
            "absolute z-[90]",
            !interactive && "pointer-events-none",
            POSITION_CLASSES[position][align],
          )}
        >
          <div
            className={twMerge(
              "rounded-[3px] border border-ui-panel-border bg-ui-panel text-xs text-base-fg shadow-xl",
              interactive ? "p-3" : "whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px]",
              panelClassName,
            )}
          >
            {content}
          </div>
        </div>
      )}
    </div>
  );
}
