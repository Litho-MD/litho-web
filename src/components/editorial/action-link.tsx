"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { useCurrentHost } from "@/lib/use-site-nav";
import { resolveSiteHref, SITES, type SiteKey } from "@/lib/sites";

export type ActionVariant = "primary" | "outline" | "ghost";
export type ActionSize = "sm" | "md" | "lg";

export interface ActionLinkProps {
  site?: SiteKey;
  suffix?: string;
  href?: string;
  external?: boolean;
  variant?: ActionVariant;
  size?: ActionSize;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<ActionSize, string> = {
  sm: "h-9 px-4 text-[10px]",
  md: "h-10 px-5 text-[11px]",
  lg: "h-12 px-6 text-[11px]",
};

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary:
    "bg-invert-bg text-invert-fg transition-opacity hover:opacity-80",
  outline:
    "invert-block border border-line-strong bg-bg text-ink hover:border-transparent",
  ghost:
    "border border-transparent bg-transparent text-muted hover:bg-invert-bg hover:text-invert-fg",
};

/**
 * Sharp-cornered architectural CTA matching getartcraft.com's `data-cta` buttons.
 * Automatically resolves Litho subdomain routes (`*.lithomd.tech`) vs path routes (`/editor`).
 */
export function ActionLink({
  site,
  suffix = "",
  href,
  external = false,
  variant = "primary",
  size = "lg",
  className,
  children,
  onClick,
}: ActionLinkProps) {
  const host = useCurrentHost();

  let targetHref = href ?? "/";
  let isExternal = external || /^https?:\/\//.test(targetHref);

  if (site) {
    const meta = SITES.find((s) => s.key === site);
    if (meta) {
      const resolved = resolveSiteHref(meta, host);
      targetHref = `${resolved.href}${suffix}`;
      isExternal = resolved.external;
    }
  }

  const classes = twMerge(
    "inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-none font-mono font-bold uppercase tracking-[0.12em] whitespace-nowrap duration-150",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );

  if (isExternal) {
    return (
      <a
        href={targetHref}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={classes}
        data-cta=""
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={targetHref} className={classes} data-cta="" onClick={onClick}>
      {children}
    </Link>
  );
}
