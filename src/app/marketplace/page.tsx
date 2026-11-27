import type { Metadata } from "next";
import { SiteLink, SiteShell } from "@/components/site-shell";
import { SITES } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Discover vetted declarative LaTeX templates for Litho.",
};

const TEMPLATES = [
  {
    id: "io.github.litho-md.template-uet-thesis",
    name: "UET Thesis & FYP Document",
    category: "Thesis",
    summary: "Official UET book-class thesis with title page, TOC/LOF/LOT, certification, and appendices.",
  },
  {
    id: "io.github.litho-md.template-uni-assignment",
    name: "University Assignment & Lab Report",
    category: "Report",
    summary: "Clean coursework cover, Submitted By/To table, question cards, alerts, and syntax-highlighted code.",
  },
  {
    id: "io.github.litho-md.template-modern-notes",
    name: "Modern Technical Notes & Study Guide",
    category: "Notes",
    summary: "Shadowed title card, GitHub alerts, keycaps, 3-state task lists, and definition lists.",
  },
  {
    id: "io.github.litho-md.template-kids-physics-book",
    name: "Children's Physics Book",
    category: "Book",
    summary: "Playful illustrated layout with TikZ atom cover art, experiments, fun facts, and quizzes.",
  },
];

export default function MarketplacePage() {
  const editorSite = SITES.find((s) => s.key === "editor")!;
  const docsSite = SITES.find((s) => s.key === "docs")!;

  return (
    <SiteShell active="marketplace">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-accent">
              marketplace.lithomd.tech · Sample Catalog
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Template Marketplace
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Every template is identified by its GitHub reverse-DNS ID (
              <code className="font-mono">io.github.&lt;owner&gt;.&lt;repo&gt;</code>
              ) and statically vetted before publication.
            </p>
          </div>
          <SiteLink
            site={docsSite}
            className="self-start rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium hover:border-foreground/40 sm:self-auto"
          >
            Publish a Template →
          </SiteLink>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-surface/60 p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted">
                    {tpl.category}
                  </span>
                  <span className="font-mono text-[11px] text-muted truncate">
                    {tpl.id}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold">{tpl.name}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {tpl.summary}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <SiteLink
                  site={editorSite}
                  className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  Open in Editor
                </SiteLink>
                <SiteLink
                  site={docsSite}
                  className="font-mono text-xs text-muted hover:text-foreground"
                >
                  Schema Docs
                </SiteLink>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
