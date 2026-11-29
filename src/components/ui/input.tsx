"use client";

import {
  forwardRef,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import type { SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { DynamicIcon } from "./dynamic-icon";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  hud?: boolean;
}

export function Label({ hud = false, className, ...props }: LabelProps) {
  return (
    <label
      className={twMerge(
        hud
          ? "hud-label text-base-fg/70"
          : "text-xs font-medium text-base-fg/80",
        className,
      )}
      {...props}
    />
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: SharpIcon;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, className, wrapperClassName, ...props },
  ref,
) {
  if (icon) {
    return (
      <div className={twMerge("relative flex items-center", wrapperClassName)}>
        <DynamicIcon
          icon={icon}
          className="pointer-events-none absolute left-2.5 text-sm text-base-fg/45"
        />
        <input
          ref={ref}
          className={twMerge(
            "h-9 w-full rounded-[3px] border border-ui-controls-border bg-ui-controls pl-8 pr-3 text-sm text-base-fg placeholder:text-base-fg/40 transition-colors hover:border-base-fg/25 focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      ref={ref}
      className={twMerge(
        "h-9 w-full rounded-[3px] border border-ui-controls-border bg-ui-controls px-3 text-sm text-base-fg placeholder:text-base-fg/40 transition-colors hover:border-base-fg/25 focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
});

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  mono?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ mono = false, className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={twMerge(
          "promptbox-scrollbar w-full rounded-[3px] border border-ui-controls-border bg-ui-controls p-3 text-sm text-base-fg placeholder:text-base-fg/40 transition-colors hover:border-base-fg/25 focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          mono && "font-mono text-xs leading-relaxed",
          className,
        )}
        {...props}
      />
    );
  },
);
