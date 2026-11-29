"use client";

import type { ReactNode } from "react";
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/icons/streamline-sharp";
import { ActionLink } from "@/components/editorial/action-link";
import { SiteShell } from "@/components/site-shell";
import type { SiteKey } from "@/lib/sites";

export interface ComingSoonAction {
  label: string;
  href: string;
  external?: boolean;
}

export interface ComingSoonViewProps {
  site: SiteKey;
  domain: string;
  title: string;
  description: string;
  icon: ReactNode;
  secondaryAction?: ComingSoonAction;
}

export function ComingSoonView({
  site,
  domain,
  title,
  description,
  icon,
  secondaryAction,
}: ComingSoonViewProps) {
  return (
    <SiteShell active={site}>
      <div className="relative flex min-h-[calc(100svh-14rem)] flex-col items-center justify-center py-12 text-center">
        <div className="relative flex w-full max-w-xl flex-col items-center border border-line bg-bg-raised px-8 py-14 md:px-12 md:py-16">
          <span
            aria-hidden="true"
            className="tick -left-[6px] -top-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick -right-[6px] -top-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick -bottom-[6px] -left-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick -bottom-[6px] -right-[6px]"
          />

          <div className="mb-8 flex h-20 w-36 items-center justify-center text-ink">
            {icon}
          </div>

          <p className="hud-label text-accent-ink">
            {domain} · Coming Soon
          </p>

          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink-strong sm:text-5xl">
            {title}
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {description}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ActionLink site="home" variant="primary" size="md">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Home
            </ActionLink>
            {secondaryAction && (
              <ActionLink
                href={secondaryAction.href}
                external={secondaryAction.external}
                variant="outline"
                size="md"
              >
                {secondaryAction.label}
                <ArrowUpRightIcon className="h-4 w-4" />
              </ActionLink>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
