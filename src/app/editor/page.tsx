import type { Metadata } from "next";
import { SiteLink, SiteShell } from "@/components/site-shell";
import { SITES } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Editor",
  description: "Compile 3-tier Litho Markdown to PDF or extract source from any Litho PDF.",
};

const STARTER_DOC = `---
template: io.github.litho-md.template-uet-thesis
title: "Sample Litho Document"
---

# Introduction

> [!TIP] Lossless Round-Trip
> Every compiled PDF embeds its exact Markdown source inside ISO 16684-1 XMP metadata.

Press [[Ctrl+Enter]] to compile.`;

export default function EditorPage() {
  const marketplaceSite = SITES.find((s) => s.key === "marketplace")!;
  const docsSite = SITES.find((s) => s.key === "docs")!;

  return (
    <SiteShell active="editor">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-accent">
              editor.lithomd.tech · Sample Workspace
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Litho Editor
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SiteLink
              site={marketplaceSite}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-foreground/40"
            >
              Switch Template
            </SiteLink>
            <SiteLink
              site={docsSite}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
            >
              Dialect Reference
            </SiteLink>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface/60">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
              <span>document.md</span>
              <span>Template: uet-thesis</span>
            </div>
            <pre className="min-h-72 overflow-x-auto p-4 font-mono text-xs leading-relaxed">
              <code>{STARTER_DOC}</code>
            </pre>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface/60">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
              <span>document.pdf</span>
              <span>XMP Embedded · Ready</span>
            </div>
            <div className="flex min-h-72 flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="h-14 w-11 rounded border-2 border-border bg-background shadow-sm" />
              <p className="text-sm font-medium">PDF Preview Placeholder</p>
              <p className="max-w-xs text-xs text-muted">
                Connect this workspace to the sandboxed Litho build worker API
                to compile Markdown and extract XMP sources live.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
