"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  resolveSiteHref,
  ROOT_DOMAIN,
  siteDomain,
  SITES,
  type SiteKey,
  type SiteMeta,
} from "@/lib/sites";

const emptySubscribe = () => () => {};

function useCurrentHost(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.host,
    () => "",
  );
}

export function SiteLink({
  site,
  className,
  children,
}: {
  site: SiteMeta;
  className?: string;
  children: React.ReactNode;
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

export function SiteShell({
  active,
  children,
}: {
  active: SiteKey;
  children: React.ReactNode;
}) {
  const activeSite = SITES.find((s) => s.key === active) ?? SITES[0];
  const homeSite = SITES[0];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <SiteLink
              site={homeSite}
              className="flex items-center gap-2.5 font-semibold tracking-tight"
            >
              <Image
                src="/litho-icon.svg"
                alt="Litho"
                width={28}
                height={28}
                className="rounded-md"
              />
              <span className="text-lg">Litho</span>
            </SiteLink>
            <span className="hidden sm:inline-block rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-muted">
              {siteDomain(activeSite)}
            </span>
          </div>

          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
            {SITES.map((site) => {
              const isActive = site.key === active;
              return (
                <SiteLink
                  key={site.key}
                  site={site}
                  className={
                    isActive
                      ? "rounded-lg bg-foreground px-3 py-1.5 text-sm font-medium text-background"
                      : "rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
                  }
                >
                  {site.label}
                </SiteLink>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        {children}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono">
            Litho-MD · {ROOT_DOMAIN}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {SITES.map((site) => (
              <SiteLink
                key={site.key}
                site={site}
                className="font-mono hover:text-foreground transition-colors"
              >
                {siteDomain(site)}
              </SiteLink>
            ))}
            <a
              href="https://github.com/Litho-MD/litho"
              target="_blank"
              rel="noreferrer"
              className="font-mono hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
