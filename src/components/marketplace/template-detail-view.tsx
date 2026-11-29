"use client";

import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  ExpandIcon,
  GitCommitHorizontalIcon,
  PenToolIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  StarIcon,
  TerminalIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { SiteFooter } from "@/components/editorial";
import { toast } from "@/components/ui";
import { REGISTRY_REPO_URL } from "@/config/apps";
import {
  getPreviewFrames,
  getTemplateCliCommand,
  getTemplateFrontmatter,
  getTemplateGitCommand,
  shortCommit,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";
import { resolveSiteHref, SITES } from "@/lib/sites";
import { useCurrentHost } from "@/lib/use-site-nav";
import { TemplatePreviewLightbox } from "./template-preview-lightbox";

type InstallTab = "frontmatter" | "cli" | "git";

const UPDATE_ISSUE_URL = `${REGISTRY_REPO_URL}/issues/new?template=update-template.yml`;

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().slice(0, 10);
}

export function TemplateDetailView({
  template,
  related,
}: {
  template: MarketplaceTemplate;
  related: MarketplaceTemplate[];
}) {
  const host = useCurrentHost();
  const [installTab, setInstallTab] = useState<InstallTab>("frontmatter");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const previewFrames = getPreviewFrames(template);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const editorMeta = SITES.find((s) => s.key === "editor")!;
  const editorResolved = resolveSiteHref(editorMeta, host);
  const editorHref = `${editorResolved.href}?template=${encodeURIComponent(template.id)}`;

  const installSnippets: Record<InstallTab, { label: string; content: string }> =
  {
    frontmatter: {
      label: "Frontmatter",
      content: getTemplateFrontmatter(template),
    },
    cli: {
      label: "CLI",
      content: `${getTemplateCliCommand(template)}\nlitho build document.md --output document.pdf`,
    },
    git: {
      label: "Git",
      content: getTemplateGitCommand(template),
    },
  };

  const activeSnippet = installSnippets[installTab];

  const copyValue = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`Copied ${label}`);
      window.setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        1800,
      );
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  return (
    <div className={twMerge("flex-1 bg-bg text-ink", template.appClass)}>
      {/* Top breadcrumb bar */}
      <div className="border-b border-line bg-bg/85 backdrop-blur-sm">
        <div className="relative mx-auto flex min-h-11 max-w-7xl flex-wrap items-center justify-between gap-4 border-x border-line px-6 py-2.5 md:px-10">
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-1.5 -left-1.5"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-1.5 -right-1.5"
          />

          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/marketplace"
              className="hud-label inline-flex items-center gap-1.5 text-muted hover:text-ink"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Marketplace
            </Link>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <span className="hud-label truncate text-(--app-ink)">
              {template.category}
            </span>
          </div>

          <span className="hud-label hidden text-faint sm:inline">
            v{template.version} · {shortCommit(template.commit)}
          </span>
        </div>
      </div>

      {/* Band 1: Overview Hero & Metadata (full-bleed bottom rule connecting registration ticks across the page) */}
      <div className="border-b border-line">
        <div className="relative mx-auto grid max-w-7xl border-x border-line lg:grid-cols-[minmax(0,1fr)_280px]">
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-1.5 -left-1.5"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-1.5 -right-1.5"
          />

          {/* Portrait Preview + Overview Hero */}
          <section
            id="overview"
            className="flex min-w-0 scroll-mt-16 flex-col bg-bg-raised"
          >
            <div className="grid flex-1 gap-8 px-6 py-8 md:grid-cols-[230px_minmax(0,1fr)] md:px-10 md:py-10">
              {previewFrames.length > 0 && (
                <div className="mx-auto w-full max-w-57.5">
                  <button
                    type="button"
                    onClick={() => openLightbox(0)}
                    aria-label={`Open full preview for ${template.name}`}
                    className="group relative mx-auto block aspect-210/297 w-full cursor-pointer overflow-hidden border border-line-strong bg-white shadow-[0_12px_28px_rgba(0,0,0,0.12)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewFrames[0]}
                      alt={`${template.name} page 1 preview`}
                      className="h-full w-full object-cover object-top"
                    />
                    <span className="hud-label absolute right-2 bottom-2 inline-flex items-center gap-1 border border-line-strong bg-bg/95 px-2 py-0.5 text-[10px] text-ink">
                      <ExpandIcon className="h-3 w-3" />
                      Zoom
                    </span>
                  </button>

                  {previewFrames.length > 1 && (
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="hud-label text-[10px] text-faint">
                        {previewFrames.length} previews
                      </span>
                      <div className="flex gap-1">
                        {previewFrames.map((src, frameIndex) => (
                          <button
                            key={`${src}-${frameIndex}`}
                            type="button"
                            onClick={() => openLightbox(frameIndex)}
                            aria-label={`Open preview page ${frameIndex + 1} of ${previewFrames.length} for ${template.name}`}
                            className="h-10 w-7 cursor-pointer overflow-hidden border border-line-strong opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={src}
                              alt=""
                              className="h-full w-full object-cover object-top"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex min-w-0 flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="hud-label border border-line bg-bg px-2 py-0.5 text-(--app-ink)">
                    {template.source}
                  </span>
                  <span className="hud-label inline-flex items-center gap-1 border border-emerald-600/40 bg-emerald-600/10 px-2 py-0.5 text-emerald-700 dark:text-emerald-400">
                    <ShieldCheckIcon className="h-3 w-3" />
                    Verified
                  </span>
                  <span className="hud-label border border-line bg-bg px-2 py-0.5 text-muted">
                    {template.license}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-medium leading-[1.05] tracking-[-0.03em] text-ink-strong sm:text-4xl">
                  {template.name}
                </h1>

                <p className="mt-2 font-mono text-xs text-faint">
                  by @{template.owner} · {template.id}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                  {template.description}
                </p>

                {template.tags.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/marketplace?q=${encodeURIComponent(`tag:${tag}`)}`}
                        className="border border-line bg-bg px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {editorResolved.external ? (
                    <a
                      href={editorHref}
                      className="hud-label inline-flex h-10 items-center gap-2 whitespace-nowrap border border-invert-bg bg-invert-bg px-4 font-bold text-invert-fg transition-opacity hover:opacity-85"
                    >
                      <PenToolIcon className="h-3.5 w-3.5" />
                      Open in Editor
                    </a>
                  ) : (
                    <Link
                      href={editorHref}
                      className="hud-label inline-flex h-10 items-center gap-2 whitespace-nowrap border border-invert-bg bg-invert-bg px-4 font-bold text-invert-fg transition-opacity hover:opacity-85"
                    >
                      <PenToolIcon className="h-3.5 w-3.5" />
                      Open in Editor
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => copyValue("id", template.id, "template ID")}
                    className="hud-label inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap border border-line bg-bg px-3.5 text-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                  >
                    {copiedKey === "id" ? (
                      <CheckIcon className="h-3.5 w-3.5" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === "id" ? "Copied" : "Copy ID"}
                  </button>

                  <a
                    href={template.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hud-label inline-flex h-10 items-center gap-1.5 whitespace-nowrap border border-line bg-bg px-3.5 text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                  >
                    GitHub
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Right Rail Top: Metadata aligned flush with Overview */}
          <aside className="relative flex flex-col border-t border-line bg-bg lg:border-t-0 lg:border-l">
            <span
              aria-hidden="true"
              className="tick z-20 hidden -bottom-1.5 -left-1.5 lg:block"
            />

            <div className="flex-1 p-5">
              <p className="hud-label text-faint">Metadata</p>
              <dl className="mt-3 divide-y divide-line border-y border-line font-mono text-xs">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-faint">Version</dt>
                  <dd className="tabular-nums text-ink">v{template.version}</dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-faint">License</dt>
                  <dd className="text-ink">{template.license}</dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-faint">Entrypoint</dt>
                  <dd className="text-ink">{template.entrypoint}</dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-faint">Stars</dt>
                  <dd className="inline-flex items-center gap-1 tabular-nums text-ink">
                    <StarIcon className="h-3 w-3 text-(--app-ink)" />
                    {template.stars}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-faint">Updated</dt>
                  <dd className="tabular-nums text-ink">
                    {formatDate(template.updatedAt)}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>

      {/* Band 2: Main documentation sections + embedded footer | Sticky TOC & Related Rail */}
      <div className="mx-auto grid max-w-7xl border-x border-line lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col">

          {/* Install */}
          <section
            id="install"
            className="scroll-mt-16 border-b border-line px-6 py-8 md:px-10"
          >
            <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-ink-strong">
              Install & Usage
            </h2>

            <div className="mt-4 border border-line bg-bg-raised">
              <div className="flex flex-wrap items-center justify-between border-b border-line bg-bg-sunken">
                <div className="flex items-stretch" role="tablist">
                  {(Object.keys(installSnippets) as InstallTab[]).map((key) => {
                    const active = installTab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setInstallTab(key)}
                        className={twMerge(
                          "hud-label cursor-pointer border-r border-line px-4 py-2.5",
                          active
                            ? "bg-invert-bg text-invert-fg"
                            : "text-muted hover:text-ink",
                        )}
                      >
                        {installSnippets[key].label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    copyValue(
                      `snippet-${installTab}`,
                      activeSnippet.content,
                      activeSnippet.label,
                    )
                  }
                  className="hud-label inline-flex cursor-pointer items-center gap-1.5 border-l border-line px-4 py-2.5 text-ink hover:bg-invert-bg hover:text-invert-fg"
                >
                  {copiedKey === `snippet-${installTab}` ? (
                    <CheckIcon className="h-3.5 w-3.5" />
                  ) : (
                    <TerminalIcon className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === `snippet-${installTab}` ? "Copied" : "Copy"}
                </button>
              </div>

              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink">
                <code>{activeSnippet.content}</code>
              </pre>
            </div>
          </section>

          {/* Schema & Shortcodes */}
          <section
            id="schema"
            className="scroll-mt-16 border-b border-line px-6 py-8 md:px-10"
          >
            <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-ink-strong">
              {template.shortcodes.length > 0
                ? "Schema & Shortcodes"
                : "Schema & Packages"}
            </h2>

            {/* Frontmatter fields */}
            <div className="mt-5">
              <p className="hud-label mb-2.5 text-faint">
                Fields ({template.fields.length})
              </p>
              {template.fieldSpecs && template.fieldSpecs.length > 0 ? (
                <div className="overflow-x-auto border border-line bg-bg-raised">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-line-strong bg-bg-sunken">
                        <th className="hud-label border-r border-line px-3.5 py-2 text-muted">
                          Field
                        </th>
                        <th className="hud-label border-r border-line px-3.5 py-2 text-muted">
                          Default
                        </th>
                        <th className="hud-label px-3.5 py-2 text-muted">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {template.fieldSpecs.map((field) => (
                        <tr key={field.name} className="border-t border-line">
                          <td className="border-r border-line px-3.5 py-2 font-mono text-ink-strong">
                            {field.name}
                          </td>
                          <td className="border-r border-line px-3.5 py-2 font-mono">
                            {field.required ? (
                              <span className="text-accent-ink">required</span>
                            ) : (
                              <span className="text-muted">
                                {field.defaultValue ?? "—"}
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-2 text-muted">
                            {field.description ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : template.fields.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border border-line bg-bg-raised p-3.5">
                  {template.fields.map((field) => (
                    <code
                      key={field}
                      className="border border-line bg-bg px-2 py-0.5 font-mono text-xs text-ink"
                    >
                      {field}
                    </code>
                  ))}
                </div>
              )}
            </div>

            {/* Tier-3 Shortcodes */}
            {template.shortcodes.length > 0 && (
              <div className="mt-6">
                <p className="hud-label mb-2.5 text-faint">
                  Shortcodes ({template.shortcodes.length})
                </p>
                {template.shortcodeSpecs &&
                  template.shortcodeSpecs.length > 0 ? (
                  <div className="overflow-hidden border border-line bg-bg">
                    <div className="-mr-px -mb-px grid sm:grid-cols-2">
                      {template.shortcodeSpecs.map((sc) => (
                        <div
                          key={sc.name}
                          className="border-r border-b border-line bg-bg-raised p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <code className="font-mono text-xs font-semibold text-(--app-ink)">
                              {sc.kind === "inline"
                                ? `:${sc.name}[...]`
                                : `:::${sc.name}`}
                            </code>
                            {sc.params && sc.params.length > 0 && (
                              <span className="truncate font-mono text-[10px] text-faint">
                                {sc.params.join(", ")}
                              </span>
                            )}
                          </div>
                          {sc.description && (
                            <p className="mt-1.5 text-xs text-muted">
                              {sc.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 border border-line bg-bg-raised p-3.5">
                    {template.shortcodes.map((sc) => (
                      <code
                        key={sc}
                        className="border border-line bg-bg px-2 py-0.5 font-mono text-xs text-(--app-ink)"
                      >
                        :::{sc}
                      </code>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Vetted CTAN Packages */}
            <div className="mt-6">
              <p className="hud-label mb-2.5 text-faint">
                Vetted Packages ({template.packages.length})
              </p>
              {template.packages.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 border border-line bg-bg-raised p-3.5">
                  {template.packages.map((pkg) => (
                    <Link
                      key={pkg}
                      href={`/marketplace?q=${encodeURIComponent(`pkg:${pkg}`)}`}
                      className="border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                    >
                      {pkg}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="border border-line bg-bg-raised px-4 py-3 text-xs leading-relaxed text-muted">
                  Uses standard LaTeX document class defaults with no additional
                  CTAN packages.
                </p>
              )}
            </div>
          </section>

          {/* Verification & Security */}
          <section
            id="verification"
            className="scroll-mt-16 px-6 py-8 md:px-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-ink-strong">
                Verification
              </h2>
              <a
                href={UPDATE_ISSUE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-label inline-flex items-center gap-1 border border-line bg-bg-raised px-3 py-1.5 text-ink hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
              >
                Update Commit
                <ArrowUpRightIcon className="h-3 w-3" />
              </a>
            </div>

            <dl className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2">
              <div className="bg-bg-raised p-3.5">
                <dt className="hud-label text-faint">Commit</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-mono text-xs text-ink">
                  <GitCommitHorizontalIcon className="h-3.5 w-3.5 shrink-0 text-faint" />
                  <a
                    href={`${template.repoUrl}/tree/${template.commit}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate underline decoration-line-strong underline-offset-4 hover:text-accent-ink"
                  >
                    {template.commit}
                  </a>
                </dd>
              </div>
              <div className="bg-bg-raised p-3.5">
                <dt className="hud-label text-faint">Attestation</dt>
                <dd className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  {template.verification.outcome} · baseline v
                  {template.verification.baselineVersion} · @
                  {template.verification.approvedBy}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-start gap-2.5 border border-line border-l-2 border-l-accent-ink bg-bg-raised p-4 text-xs leading-relaxed text-muted">
              <ShieldAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <p>
                Statically scanned against forbidden TeX primitives and
                Litho&apos;s CTAN allowlist on the pinned commit. Review source
                files before running outside Litho&apos;s sandboxed worker.
              </p>
            </div>
          </section>

          <SiteFooter embedded className="mt-auto" />
        </div>

        {/* Sticky Right Rail: TOC & Related Templates */}
        <aside className="border-t border-line bg-bg lg:border-t-0 lg:border-l">
          <div className="lg:sticky lg:top-12">
            <div
              className={twMerge(
                "p-5",
                related.length > 0 && "border-b border-line",
              )}
            >
              <p className="hud-label text-faint">On this page</p>
              <nav
                aria-label="On this page"
                className="mt-3 flex flex-col gap-2"
              >
                {[
                  { id: "overview", label: "Overview" },
                  { id: "install", label: "Install & Usage" },
                  {
                    id: "schema",
                    label:
                      template.shortcodes.length > 0
                        ? "Schema & Shortcodes"
                        : "Schema & Packages",
                  },
                  { id: "verification", label: "Verification" },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="font-mono text-xs text-muted hover:text-accent-ink"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            {related.length > 0 && (
              <div className="p-5">
                <p className="hud-label text-faint">More templates</p>
                <ul className="mt-3 divide-y divide-line border border-line bg-bg-raised">
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/marketplace/${encodeURIComponent(item.id)}`}
                        className="group block px-3 py-2.5 transition-colors hover:bg-invert-bg hover:text-invert-fg"
                      >
                        <p className="truncate font-display text-sm text-ink-strong group-hover:text-invert-fg">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-faint group-hover:text-invert-fg/75">
                          {item.category}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      <TemplatePreviewLightbox
        template={lightboxOpen ? template : null}
        onClose={() => setLightboxOpen(false)}
        initialIndex={lightboxIndex}
      />
    </div>
  );
}
