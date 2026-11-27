import type { Metadata } from "next";
import { SiteLink, SiteShell } from "@/components/site-shell";
import { SITES } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Litho dialect, template conventions, and sandboxed compilation docs.",
};

const TIERS = [
  {
    tier: "Tier 1",
    name: "CommonMark Baseline",
    items: "Headings, lists, multi-block list items, blockquotes, code fences, links, images, escapes",
  },
  {
    tier: "Tier 2",
    name: "Built-in Technical Extensions",
    items: "Labeled equations, [#id] cross-refs, xltabular tables, > [!NOTE] alerts, [[Ctrl+K]], :::columns, :::figure",
  },
  {
    tier: "Tier 3",
    name: "Template-Declared Shortcodes",
    items: "Typed frontmatter fields and custom :::block / {{inline}} components from schema.json",
  },
];

export default function DocsPage() {
  const editorSite = SITES.find((s) => s.key === "editor")!;
  const marketplaceSite = SITES.find((s) => s.key === "marketplace")!;

  return (
    <SiteShell active="docs">
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-3">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Sections
          </p>
          <ul className="space-y-2 text-sm">
            <li className="font-medium text-accent">Getting Started</li>
            <li className="text-muted">Three-Tier Dialect</li>
            <li className="text-muted">Template Authoring</li>
            <li className="text-muted">PDF XMP Recovery</li>
            <li className="text-muted">Sandbox & Security</li>
          </ul>
        </aside>

        <article className="space-y-8 lg:col-span-9">
          <div className="space-y-3">
            <p className="font-mono text-xs text-accent">
              docs.lithomd.tech · Sample Docs
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Litho Documentation
            </h1>
            <p className="max-w-2xl text-base text-muted">
              A template package is just a Git repository containing{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs">
                manifest.json
              </code>
              ,{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs">
                template/main.tex
              </code>
              , an optional{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs">
                schema.json
              </code>
              , and{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs">
                preview.png
              </code>
              .
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {TIERS.map((t) => (
              <div
                key={t.tier}
                className="rounded-xl border border-border bg-surface/60 p-5"
              >
                <span className="font-mono text-xs text-accent">{t.tier}</span>
                <h2 className="mt-1 font-semibold">{t.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {t.items}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <SiteLink
              site={marketplaceSite}
              className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              Browse Templates →
            </SiteLink>
            <SiteLink
              site={editorSite}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface"
            >
              Try in Editor
            </SiteLink>
          </div>
        </article>
      </div>
    </SiteShell>
  );
}
