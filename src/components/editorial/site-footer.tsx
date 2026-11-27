"use client";

import Link from "next/link";
import { useCurrentHost } from "@/lib/use-site-nav";
import {
  CORE_REPO_URL,
  REGISTRY_RAW_URL,
  REGISTRY_REPO_URL,
  REGISTRY_SUBMIT_URL,
} from "@/config/apps";
import { resolveSiteHref, ROOT_DOMAIN, SITES, type SiteKey } from "@/lib/sites";
import { LithoMark } from "./litho-mark";

interface FooterLinkItem {
  label: string;
  site?: SiteKey;
  suffix?: string;
  href?: string;
  external?: boolean;
}

const FOOTER_COLUMNS: ReadonlyArray<{
  title: string;
  items: FooterLinkItem[];
}> = [
  {
    title: "Workspace",
    items: [
      { label: "Home", site: "home" },
      { label: "Markdown Editor", site: "editor" },
      { label: "PDF Source Extractor", site: "editor", suffix: "?mode=extract" },
      { label: "Template Marketplace", site: "marketplace" },
      { label: "Documentation", site: "docs" },
    ],
  },
  {
    title: "Templates",
    items: [
      { label: "All Templates", site: "marketplace" },
      { label: "UET Thesis & FYP", site: "marketplace", suffix: "#uet-thesis" },
      {
        label: "University Assignment",
        site: "marketplace",
        suffix: "#uni-assignment",
      },
      { label: "Modern Technical Notes", site: "marketplace", suffix: "#modern-notes" },
      { label: "Kids Physics Book", site: "marketplace", suffix: "#kids-physics" },
      {
        label: "Submit a Template",
        href: REGISTRY_SUBMIT_URL,
        external: true,
      },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "3-Tier Dialect Spec", site: "docs" },
      { label: "Template Registry", href: REGISTRY_REPO_URL, external: true },
      { label: "Raw registry.json", href: REGISTRY_RAW_URL, external: true },
      {
        label: "Manifest Schema",
        href: `${REGISTRY_REPO_URL}/blob/main/schemas/manifest.schema.json`,
        external: true,
      },
      {
        label: "Submission Guide",
        href: `${REGISTRY_REPO_URL}/blob/main/SUBMISSION.md`,
        external: true,
      },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "Litho-MD on GitHub",
        href: "https://github.com/Litho-MD",
        external: true,
      },
      { label: "Litho Core", href: CORE_REPO_URL, external: true },
      {
        label: "Report an Issue",
        href: `${CORE_REPO_URL}/issues`,
        external: true,
      },
      {
        label: "MIT License",
        href: `${REGISTRY_REPO_URL}/blob/main/LICENSE`,
        external: true,
      },
    ],
  },
];

export function SiteFooter() {
  const host = useCurrentHost();

  const resolveItem = (item: FooterLinkItem) => {
    if (item.site) {
      const meta = SITES.find((s) => s.key === item.site)!;
      const res = resolveSiteHref(meta, host);
      return { href: `${res.href}${item.suffix ?? ""}`, external: res.external, newTab: false };
    }
    return {
      href: item.href ?? "/",
      external: Boolean(item.external),
      newTab: Boolean(item.external),
    };
  };

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[1280px] border-x border-line">
        <div className="grid gap-px bg-line md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="bg-bg p-6 md:col-span-4 md:p-10 lg:col-span-1">
            <div className="flex items-center gap-2.5 text-ink-strong">
              <LithoMark className="h-7 w-auto" accentTop />
              <span className="font-display text-xl tracking-[-0.03em]">
                LITHO
              </span>
            </div>
            <p className="mt-4 max-w-xs leading-relaxed text-muted">
              Open-source, template-driven Markdown-to-LaTeX publishing with
              lossless ISO 16684-1 XMP source recovery.
            </p>
            <p className="hud-label mt-6 text-faint">{ROOT_DOMAIN}</p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="bg-bg p-6 md:p-8"
            >
              <p className="hud-label text-faint">{col.title}</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {col.items.map((item) => {
                  const target = resolveItem(item);
                  return (
                    <li key={item.label}>
                      {target.external ? (
                        <a
                          href={target.href}
                          target={target.newTab ? "_blank" : undefined}
                          rel={target.newTab ? "noopener noreferrer" : undefined}
                          className="text-sm text-muted transition-colors hover:text-ink"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={target.href}
                          className="text-sm text-muted transition-colors hover:text-ink"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-line bg-bg px-6 py-4 sm:flex-row sm:items-center md:px-10">
          <p className="hud-label text-faint">
            © 2026 Litho-MD · Reproducible Technical Publishing
          </p>
          <p className="hud-label text-faint">
            3-Tier Dialect · Declarative LaTeX · XMP Round-Trip
          </p>
        </div>
      </div>
    </footer>
  );
}
