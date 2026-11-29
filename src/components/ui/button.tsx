"use client";

import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { LoaderCircleIcon, type SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { DynamicIcon } from "./dynamic-icon";

export const NEUTRAL_BUTTON_HOVER_CLASSES =
  "hover:bg-base-fg/[0.07] hover:border-base-fg/25";

type AnchorProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof ButtonHTMLAttributes<HTMLButtonElement>
>;

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "action"
  | "destructive"
  | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: SharpIcon;
  iconClassName?: string;
  iconFlip?: boolean;
  htmlFor?: string;
  variant?: ButtonVariant;
  loading?: boolean;
  as?: "button" | "link";
  href?: string;
  target?: string;
  rel?: string;
}

function getVariantClassNames(variant: ButtonVariant) {
  switch (variant) {
    case "secondary":
      return "bg-ui-card text-base-fg border border-ui-controls-border";
    case "action":
      return "bg-ui-controls text-base-fg border border-ui-controls-border";
    case "destructive":
      return "bg-red-500 hover:bg-red-400 text-white";
    case "ghost":
      return "bg-transparent text-base-fg/70 hover:text-base-fg";
    case "primary":
    default:
      return "bg-ui-ink hover:bg-ui-ink/90 text-ui-panel font-bold";
  }
}

export const Button = ({
  icon,
  iconClassName,
  children,
  className: propsClassName,
  htmlFor,
  variant: propsVariant = "primary",
  disabled,
  iconFlip = false,
  loading,
  as = "button",
  href,
  target,
  rel,
  type = "button",
  ...rest
}: ButtonProps) => {
  const disabledClass = disabled || loading ? "opacity-50 pointer-events-none" : "";

  const className = twMerge(
    "w-fit cursor-pointer rounded-[3px] font-mono text-xs font-semibold uppercase tracking-[0.12em] px-3.5 py-2 border border-transparent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-base-fg/60 transition-colors duration-150 inline-flex gap-2 items-center justify-center",
    getVariantClassNames(propsVariant),
    (propsVariant === "secondary" ||
      propsVariant === "action" ||
      propsVariant === "ghost") &&
      NEUTRAL_BUTTON_HOVER_CLASSES,
    propsClassName,
    disabledClass,
  );

  const content = (
    <>
      {loading && !iconFlip ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : icon && !iconFlip ? (
        <DynamicIcon icon={icon} className={iconClassName} />
      ) : null}
      {children}
      {loading && iconFlip ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : icon && iconFlip ? (
        <DynamicIcon icon={icon} className={iconClassName} />
      ) : null}
    </>
  );

  if (htmlFor) {
    return (
      <label className={className} htmlFor={htmlFor} style={rest.style}>
        {content}
      </label>
    );
  }

  if (as === "link" && href) {
    return (
      <a
        href={href}
        className={className}
        style={rest.style}
        target={target}
        rel={rel ?? (target === "_blank" ? "noreferrer" : undefined)}
        {...(rest as unknown as AnchorProps)}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={className}
      disabled={disabled || loading}
      {...rest}
    >
      {content}
    </button>
  );
};

export default Button;
