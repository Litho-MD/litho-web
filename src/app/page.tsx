import { SiteLink, SiteShell } from "@/components/site-shell";
import { siteDomain, SITES } from "@/lib/sites";

const SAMPLE_MD = `---
template: io.github.litho-md.template-uet-thesis
title: "Reproducible Technical Publishing"
---

# System Architecture

See [#eq:roundtrip] and [#fig:pipeline].

$$ {#eq:roundtrip}
\\text{Extract}\\big(\\text{Build}(M, T)\\big) \\equiv M
$$

:::figure src="pipeline.pdf" caption="Litho pipeline" width="75%" label="fig:pipeline"
:::`;

export default function HomePage() {
  const docsSite = SITES.find((s) => s.key === "docs")!;
  const editorSite = SITES.find((s) => s.key === "editor")!;
  const subSites = SITES.filter((s) => s.key !== "home");

  return (
    <SiteShell active="home">
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" />
            lithomd.tech · Sample Home
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Write Markdown. Publish LaTeX-grade PDFs.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Litho pairs a three-tier Markdown dialect with declarative LaTeX
            templates and lossless PDF XMP source recovery — zero raw TeX in
            your content files.
          </p>
          <div className="flex flex-wrap gap-3">
            <SiteLink
              site={editorSite}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Open Editor
            </SiteLink>
            <SiteLink
              site={docsSite}
              className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold transition-colors hover:border-foreground/40"
            >
              Read the Docs
            </SiteLink>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
              <span>thesis.md</span>
              <span>3-Tier Litho Markdown</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
              <code>{SAMPLE_MD}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-5 sm:grid-cols-3">
        {subSites.map((site) => (
          <SiteLink
            key={site.key}
            site={site}
            className="group flex flex-col justify-between rounded-xl border border-border bg-surface/60 p-6 transition-colors hover:border-accent"
          >
            <div>
              <p className="font-mono text-xs text-accent">
                {siteDomain(site)}
              </p>
              <h2 className="mt-2 text-lg font-semibold">{site.label}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {site.tagline}
              </p>
            </div>
            <span className="mt-6 font-mono text-xs text-muted group-hover:text-foreground">
              Visit {site.label} →
            </span>
          </SiteLink>
        ))}
      </section>
    </SiteShell>
  );
}
