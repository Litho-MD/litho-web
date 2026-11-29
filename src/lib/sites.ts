export type SiteKey = "home" | "docs" | "editor" | "download" | "marketplace";

export interface SiteMeta {
  key: SiteKey;
  label: string;
  subdomain: string | null;
  path: string;
  tagline: string;
}

export const ROOT_DOMAIN =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim().toLowerCase() || "lithomd.tech";

export const SITES: readonly SiteMeta[] = [
  {
    key: "home",
    label: "Home",
    subdomain: null,
    path: "/",
    tagline: "Overview & 3-tier Markdown publishing ecosystem",
  },
  {
    key: "docs",
    label: "Docs",
    subdomain: "docs",
    path: "/docs",
    tagline: "Dialect specification, CLI reference, and template authoring",
  },
  {
    key: "editor",
    label: "Editor",
    subdomain: "editor",
    path: "/editor",
    tagline: "Browser editor, live PDF compiler, and XMP source extractor",
  },
  {
    key: "download",
    label: "Download",
    subdomain: "download",
    path: "/download",
    tagline: "Native desktop builds for the Litho compiler and XMP tools",
  },
  {
    key: "marketplace",
    label: "Marketplace",
    subdomain: "marketplace",
    path: "/marketplace",
    tagline: "Community and institutional LaTeX template packages",
  },
] as const;

export const SUBDOMAIN_TO_PATH: Record<string, string> = Object.fromEntries(
  SITES.filter((s): s is SiteMeta & { subdomain: string } => s.subdomain !== null).map(
    (s) => [s.subdomain, s.path],
  ),
);

export function siteDomain(site: SiteMeta): string {
  return site.subdomain ? `${site.subdomain}.${ROOT_DOMAIN}` : ROOT_DOMAIN;
}

/**
 * Resolve a link target that uses real subdomains on `*.lithomd.tech` (or `*.localhost`)
 * and path-based routes (`/docs`, `/editor`, `/marketplace`) on plain `localhost` or Vercel previews.
 */
export function resolveSiteHref(
  site: SiteMeta,
  currentHost: string,
): { href: string; external: boolean } {
  if (!currentHost) {
    return { href: site.path, external: false };
  }

  const [hostname, port] = currentHost.toLowerCase().split(":");
  const isProdRoot =
    hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`);
  const isSubLocalhost =
    hostname.endsWith(".localhost") && hostname !== "localhost";

  if (isProdRoot) {
    const targetHost = siteDomain(site);
    return {
      href: `https://${targetHost}`,
      external: hostname !== targetHost,
    };
  }

  if (isSubLocalhost) {
    const targetHost = site.subdomain ? `${site.subdomain}.localhost` : "localhost";
    const suffix = port ? `:${port}` : "";
    return {
      href: `http://${targetHost}${suffix}`,
      external: hostname !== targetHost,
    };
  }

  return { href: site.path, external: false };
}
