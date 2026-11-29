"use client";

import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { useCurrentHost } from "@/lib/use-site-nav";
import {
  CONTACT_EMAIL,
  CORE_REPO_URL,
  DISCORD_URL,
  DISCUSSIONS_URL,
  GITHUB_ORG_URL,
  YOUTUBE_URL,
} from "@/config/apps";
import { resolveSiteHref, SITES, type SiteKey } from "@/lib/sites";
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
      { label: "Download", site: "download" },
      { label: "Template Marketplace", site: "marketplace" },
      { label: "Documentation", site: "docs" },
    ],
  },
  {
    title: "Templates",
    items: [
      { label: "All Categories", site: "marketplace" },
      {
        label: "Academic & Thesis",
        site: "marketplace",
        suffix: "?category=academic-thesis",
      },
      {
        label: "Assignment & Lab",
        site: "marketplace",
        suffix: "?category=assignment-lab",
      },
      {
        label: "Notes & Study",
        site: "marketplace",
        suffix: "?category=notes-study",
      },
      {
        label: "Book & Guide",
        site: "marketplace",
        suffix: "?category=book-guide",
      },
      {
        label: "Paper & Journal",
        site: "marketplace",
        suffix: "?category=paper-journal",
      },
      {
        label: "Presentation",
        site: "marketplace",
        suffix: "?category=presentation",
      },
      {
        label: "Report & Proposal",
        site: "marketplace",
        suffix: "?category=report-proposal",
      },
      {
        label: "Resume & CV",
        site: "marketplace",
        suffix: "?category=resume-cv",
      },
    ],
  },
  {
    title: "Documentation",
    items: [
      { label: "Getting Started", site: "docs", suffix: "#getting-started" },
      { label: "Authoring", site: "docs", suffix: "#authoring" },
      { label: "Templates", site: "docs", suffix: "#templates" },
      { label: "Compiler", site: "docs", suffix: "#compiler" },
      { label: "CLI & Tooling", site: "docs", suffix: "#cli-tooling" },
      { label: "Integrations", site: "docs", suffix: "#integrations" },
      { label: "AI & Agents", site: "docs", suffix: "#ai-agents" },
      { label: "Reference", site: "docs", suffix: "#reference" },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "GitHub Discussions",
        href: DISCUSSIONS_URL,
        external: true,
      },
      {
        label: "Discord",
        href: DISCORD_URL,
        external: true,
      },
      {
        label: "YouTube",
        href: YOUTUBE_URL,
        external: true,
      },
      {
        label: "Litho-MD on GitHub",
        href: GITHUB_ORG_URL,
        external: true,
      },
      { label: "Litho Core", href: CORE_REPO_URL, external: true },
      {
        label: "Report an Issue",
        href: `${CORE_REPO_URL}/issues`,
        external: true,
      },
    ],
  },
];

export function SiteFooter({
  embedded = false,
  className,
}: {
  /** Render flush inside a content column (e.g. beside a persistent sidebar) with container-aware grid sizing. */
  embedded?: boolean;
  className?: string;
} = {}) {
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
    <footer className={twMerge("border-t border-line", embedded && "@container", className)}>
      <div
        className={twMerge(
          embedded ? "w-full" : "mx-auto max-w-7xl border-x border-line",
        )}
      >
        <div
          className={twMerge(
            "grid gap-px bg-line",
            embedded
              ? "@sm:grid-cols-2 @3xl:grid-cols-4"
              : "md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]",
          )}
        >
          <div
            className={twMerge(
              "bg-bg p-6",
              embedded
                ? "@sm:col-span-2 @3xl:col-span-4 md:px-8 md:py-7"
                : "md:col-span-4 md:p-10 lg:col-span-1",
            )}
          >
            <div className="flex items-center gap-2.5 text-ink-strong">
              <LithoMark className="h-7 w-auto" accentTop />
              <span className="font-display text-xl tracking-[-0.03em]">
                LITHO
              </span>
            </div>
            <p className="mt-4 max-w-xs leading-relaxed text-muted">
              Template-driven Markdown-to-LaTeX publishing ecosystem with lossless PDF source recovery.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hud-label mt-6 inline-block text-faint transition-colors hover:text-ink"
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className={twMerge("bg-bg p-6", embedded ? "md:p-7" : "md:p-8")}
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

        <div
          className={twMerge(
            "flex min-h-12 flex-col items-start justify-center gap-1.5 border-t border-line bg-bg px-6 py-3 sm:h-12 sm:flex-row sm:items-center sm:justify-between sm:py-0",
            embedded ? "md:px-8" : "md:px-10",
          )}
        >
          <p className="hud-label text-faint">
            © 2026 Litho-MD
          </p>
          <p className="hud-label text-faint">
            Free and open source
          </p>
        </div>
      </div>
    </footer>
  );
}
