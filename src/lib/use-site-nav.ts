"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { resolveSiteHref, SITES, type SiteKey } from "./sites";

const emptySubscribe = () => () => {};

/**
 * Returns `window.location.host` on the client and `""` during SSR/prerender
 * so subdomain-aware links resolve without hydration mismatches.
 */
export function useCurrentHost(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.host,
    () => "",
  );
}

/**
 * Imperative navigation helper that works across both `*.lithomd.tech`
 * subdomains and local/preview `/docs`, `/editor`, `/marketplace` routes.
 */
export function useNavigateToSite() {
  const router = useRouter();
  const host = useCurrentHost();

  return (siteKey: SiteKey, suffix = "") => {
    const site = SITES.find((s) => s.key === siteKey);
    if (!site) return;
    const { href } = resolveSiteHref(site, host);
    router.push(`${href}${suffix}`);
  };
}
