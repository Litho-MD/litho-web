"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ScrollChoreo, SiteFooter, SiteNav } from "@/components/editorial";
import { useCurrentHost } from "@/lib/use-site-nav";
import { resolveSiteHref, type SiteKey, type SiteMeta } from "@/lib/sites";

export function SiteLink({
  site,
  className,
  children,
}: {
  site: SiteMeta;
  className?: string;
  children: ReactNode;
}) {
  const host = useCurrentHost();
  const { href, external } = resolveSiteHref(site, host);

  if (external) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/**
 * Shared architectural shell for `/editor`, `/docs`, and `/marketplace`
 * using the exact editorial SiteNav, 1280px bordered column frame, and SiteFooter.
 */
export function SiteShell({
  active,
  children,
}: {
  active: SiteKey;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteNav active={active} />
      <main
        id="main"
        className="mx-auto w-full max-w-[1280px] flex-1 border-x border-line px-6 py-12 md:px-10"
      >
        {children}
      </main>
      <SiteFooter />
      <ScrollChoreo />
    </div>
  );
}
