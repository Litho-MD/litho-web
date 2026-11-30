"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  MenuIcon,
  XIcon,
} from "@/components/icons/streamline-sharp";
import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useCurrentHost } from "@/lib/use-site-nav";
import {
  CORE_REPO_URL,
  GITHUB_ORG_URL,
  REGISTRY_SUBMIT_URL,
} from "@/config/apps";
import { resolveSiteHref, SITES, type SiteKey } from "@/lib/sites";
import { LithoMark } from "./litho-mark";
import { ThemeToggle } from "./theme-toggle";

interface NavChild {
  label: string;
  description: string;
  badge?: string;
  site?: SiteKey;
  suffix?: string;
  href?: string;
  external?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  children: NavChild[];
}

const NAV_GROUPS: Record<string, NavGroup> = {
  workspace: {
    id: "workspace",
    label: "Workspace",
    children: [
      {
        label: "Markdown Editor",
        description: "Write 3-tier Markdown with live PDF compilation",
        badge: "coming soon",
        site: "editor",
      },
      {
        label: "PDF Source Extractor",
        description: "Recover original Markdown from ISO 16684-1 XMP",
        badge: "coming soon",
        site: "editor",
        suffix: "?mode=extract",
      },
      {
        label: "API Playground",
        description: "Inspect OpenAPI schemas and run live test requests",
        badge: "coming soon",
        site: "docs",
        suffix: "/api-reference/compileDocument",
      },
      {
        label: "Submit a Template",
        description: "Publish a declarative LaTeX template to the registry",
        href: REGISTRY_SUBMIT_URL,
        external: true,
      },
      {
        label: "CLI & MCP Server",
        description: "Local Python compiler, sandbox worker, and AI tools",
        badge: "coming soon",
        href: CORE_REPO_URL,
        external: true,
      },
    ],
  },
};

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function SiteNav({ active = "home" }: { active?: SiteKey }) {
  const pathname = usePathname();
  const host = useCurrentHost();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const resolveLink = (siteKey: SiteKey, suffix = "") => {
    const meta = SITES.find((s) => s.key === siteKey)!;
    const resolved = resolveSiteHref(meta, host);
    return { href: `${resolved.href}${suffix}`, external: resolved.external };
  };

  const isActive = (key: SiteKey) => {
    if (active === key) return true;
    if (key === "home") return pathname === "/";
    return pathname === `/${key}` || pathname.startsWith(`/${key}/`);
  };

  const homeLink = resolveLink("home");
  const editorLink = resolveLink("editor");
  const docsLink = resolveLink("docs");
  const downloadLink = resolveLink("download");
  const marketplaceLink = resolveLink("marketplace");

  const linkWrap =
    "group flex h-full items-center px-2.5 hud-label whitespace-nowrap";
  const pillBase =
    "flex items-center gap-1.5 px-1.5 py-0.5 group-hover:bg-invert-bg group-hover:text-invert-fg";
  const pillActive = "bg-invert-bg text-invert-fg";

  const renderBadge = (badge: string, active = false) => (
    <span
      className={twMerge(
        "border px-1.5 py-0.5 font-mono text-[10px] leading-none uppercase tracking-widest group-hover:border-invert-fg/25 group-hover:text-invert-fg/75",
        active
          ? "border-invert-fg/25 text-invert-fg/75"
          : "border-line text-faint",
      )}
    >
      {badge}
    </span>
  );

  const renderSiteNavLink = (
    siteKey: SiteKey,
    label: string,
    badge?: string,
    extraLiClass = "",
  ) => {
    const { href, external } = resolveLink(siteKey);
    const current = isActive(siteKey);
    const cls = twMerge(linkWrap, current ? "text-ink" : "text-muted hover:text-ink");
    const inner = (
      <span className={twMerge(pillBase, current && pillActive)}>
        {label}
        {badge && renderBadge(badge, current)}
      </span>
    );

    return (
      <li className={twMerge("flex items-stretch", extraLiClass)}>
        {external ? (
          <a href={href} aria-current={current ? "page" : undefined} className={cls}>
            {inner}
          </a>
        ) : (
          <Link href={href} aria-current={current ? "page" : undefined} className={cls}>
            {inner}
          </Link>
        )}
      </li>
    );
  };

  const renderDropdown = (group: NavGroup) => {
    const isOpen = openMenu === group.id;
    const isGroupActive = group.id === "workspace" && isActive("editor");
    return (
      <li key={group.id} className="relative flex items-stretch">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setOpenMenu(isOpen ? null : group.id)}
          className={twMerge(
            linkWrap,
            "cursor-pointer focus:outline-none",
            isOpen || isGroupActive ? "text-ink" : "text-muted hover:text-ink",
          )}
        >
          <span
            className={twMerge(pillBase, (isOpen || isGroupActive) && pillActive)}
          >
            {group.label}
            <ChevronDownIcon
              aria-hidden="true"
              className={twMerge(
                "h-3 w-3 transition-transform duration-150",
                isOpen && "rotate-180",
              )}
            />
          </span>
        </button>

        {isOpen && (
          <div className="absolute left-0 top-full z-50 w-76 border border-line bg-bg shadow-xl">
            <ul className="divide-y divide-line">
              {group.children.map((item) => {
                const target = item.site
                  ? resolveLink(item.site, item.suffix ?? "")
                  : { href: item.href ?? "/", external: Boolean(item.external) };
                const rowClass =
                  "group group/item block bg-bg px-4 py-3 transition-colors hover:bg-invert-bg hover:text-invert-fg";

                const content = (
                  <>
                    <div className="hud-label flex items-center justify-between gap-2 text-ink group-hover/item:text-invert-fg">
                      <span>{item.label}</span>
                      <div className="flex items-center gap-2">
                        {item.badge && renderBadge(item.badge)}
                        {item.external && (
                          <ArrowUpRightIcon
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-faint group-hover/item:text-invert-fg/75"
                          />
                        )}
                      </div>
                    </div>
                    <div className="mt-1 text-xs leading-snug text-muted group-hover/item:text-invert-fg/75">
                      {item.description}
                    </div>
                  </>
                );

                return (
                  <li key={item.label}>
                    {target.external ? (
                      <a
                        href={target.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        className={rowClass}
                        onClick={() => setOpenMenu(null)}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link
                        href={target.href}
                        className={rowClass}
                        onClick={() => setOpenMenu(null)}
                      >
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <nav
      ref={navRef}
      id="site-nav"
      className="sticky left-0 top-0 z-50 w-full border-b border-line bg-bg/95 backdrop-blur-sm"
    >
      <div className="flex min-h-12 items-stretch justify-between">
        {/* Left: Brand mark + primary horizontal HUD links */}
        <div className="flex min-w-0 items-stretch">
          {homeLink.external ? (
            <a
              href={homeLink.href}
              aria-label="Litho Home"
              className="flex items-center gap-2 border-r border-line px-4 text-ink-strong transition-opacity hover:opacity-70 sm:px-5"
            >
              <LithoMark className="h-5 w-auto" accentTop />
              <span className="border px-1.5 py-0.5 font-mono text-[10px] leading-none uppercase tracking-widest group-hover:border-invert-fg/25 group-hover:text-invert-fg/75 border-line text-faint">
                alpha
              </span>
            </a>
          ) : (
            <Link
              href={homeLink.href}
              aria-label="Litho Home"
              className="flex items-center gap-2 border-r border-line px-4 text-ink-strong transition-opacity hover:opacity-70 sm:px-5"
            >
              <LithoMark className="h-5 w-auto" accentTop />
              <span className="border px-1.5 py-0.5 font-mono text-[10px] leading-none uppercase tracking-widest group-hover:border-invert-fg/25 group-hover:text-invert-fg/75 border-line text-faint">
                alpha
              </span>
            </Link>
          )}

          <nav
            aria-label="Main"
            className="hidden min-w-0 items-stretch lg:flex"
          >
            <ul className="flex h-full flex-wrap items-stretch">
              {renderSiteNavLink("home", "Home")}
              {renderDropdown(NAV_GROUPS.workspace)}
              {renderSiteNavLink("docs", "Docs", "coming soon")}
              {renderSiteNavLink("download", "Download", "coming soon")}
              {renderSiteNavLink(
                "marketplace",
                "Templates",
                "",
                "ml-1.5 border-l border-line pl-1.5",
              )}
            </ul>
          </nav>
        </div>

        {/* Right: GitHub, ThemeToggle, Open Editor CTA, Mobile Menu */}
        <div className="flex shrink-0 items-stretch">
          <div className="hidden items-stretch md:flex">
            <a
              href={GITHUB_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Litho on GitHub"
              title="Litho on GitHub"
              className="flex w-12 items-center justify-center border-l border-line text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>

            <ThemeToggle className="w-12 border-l border-line" />

            {editorLink.external ? (
              <a
                href={editorLink.href}
                className="inline-flex h-full w-fit items-center justify-center gap-2 rounded-none border-l border-line bg-invert-bg px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap text-invert-fg transition-opacity duration-150 hover:opacity-80"
                data-cta=""
              >
                Open Editor
              </a>
            ) : (
              <Link
                href={editorLink.href}
                className="inline-flex h-full w-fit items-center justify-center gap-2 rounded-none border-l border-line bg-invert-bg px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap text-invert-fg transition-opacity duration-150 hover:opacity-80"
                data-cta=""
              >
                Open Editor
              </Link>
            )}
          </div>

          <div className="flex items-stretch md:hidden">
            <ThemeToggle className="w-12 border-l border-line" />
          </div>

          <div className="flex items-stretch lg:hidden">
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex w-12 cursor-pointer items-center justify-center border-l border-line text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <span className="sr-only">
                {mobileOpen ? "Close main menu" : "Open main menu"}
              </span>
              {mobileOpen ? (
                <XIcon className="h-4 w-4" />
              ) : (
                <MenuIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="border-t border-line bg-bg lg:hidden"
        >
          <ul className="divide-y divide-line">
            {[
              { label: "Home", ...homeLink },
              { label: "Markdown Editor", ...editorLink },
              {
                label: "PDF Source Extractor",
                ...resolveLink("editor", "?mode=extract"),
              },
              {
                label: "API Playground",
                ...resolveLink("docs", "/api-reference/compileDocument"),
              },
              { label: "Docs", ...docsLink },
              { label: "Download", ...downloadLink },
              { label: "Templates", ...marketplaceLink },
              {
                label: "Submit a Template",
                href: REGISTRY_SUBMIT_URL,
                external: true,
                newTab: true,
              },
              {
                label: "GitHub",
                href: GITHUB_ORG_URL,
                external: true,
                newTab: true,
              },
            ].map((item) => (
              <li key={item.label}>
                {item.external ? (
                  <a
                    href={item.href}
                    target={"newTab" in item && item.newTab ? "_blank" : undefined}
                    rel={
                      "newTab" in item && item.newTab
                        ? "noopener noreferrer"
                        : undefined
                    }
                    onClick={() => setMobileOpen(false)}
                    className="hud-label block px-5 py-3.5 text-muted hover:bg-invert-bg hover:text-invert-fg"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="hud-label block px-5 py-3.5 text-muted hover:bg-invert-bg hover:text-invert-fg"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
