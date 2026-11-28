"use client";

import {
  ArrowUpRightIcon,
  CheckIcon,
  ExpandIcon,
  ShieldCheckIcon,
  StarIcon,
  TerminalIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { toast } from "@/components/ui";
import {
  getTemplateCliCommand,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";

export interface TemplateCardProps {
  template: MarketplaceTemplate;
  onTagClick?: (tag: string) => void;
  onPreview?: (template: MarketplaceTemplate) => void;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TemplateCard({
  template,
  onTagClick,
  onPreview,
}: TemplateCardProps) {
  const [copied, setCopied] = useState(false);
  const detailHref = `/marketplace/${encodeURIComponent(template.id)}`;
  const cliCommand = getTemplateCliCommand(template);
  const visibleTags = template.tags.slice(0, 3);
  const extraTagCount = Math.max(0, template.tags.length - visibleTags.length);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopied(true);
      toast.success(`Copied: ${cliCommand}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy command.");
    }
  };

  return (
    <article
      className={twMerge(
        "group relative flex h-full flex-col border border-line bg-bg-raised transition-[background-color,border-color] duration-150 ease-out hover:border-line-strong hover:bg-[color-mix(in_srgb,var(--ink)_4%,var(--bg-raised))]",
        template.appClass,
      )}
    >
      {/* Top category accent rule on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 bg-(--app) transition-transform duration-300 ease-out group-hover:scale-x-100"
      />

      {/* Full-bleed A4 Portrait Preview (zero padding) */}
      <div className="relative aspect-[210/297] w-full overflow-hidden border-b border-line bg-white">
        <Link
          href={detailHref}
          aria-label={`Open ${template.name}`}
          className="block h-full w-full focus-visible:outline-offset-[-2px]"
        >
          {template.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={template.previewUrl}
              alt={`${template.name} page 1 preview`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-bg-sunken">
              <span className="font-display text-4xl tracking-[-0.04em] text-(--app-ink)">
                {initials(template.name)}
              </span>
              <span className="hud-label text-[10px] text-muted">
                No preview
              </span>
            </div>
          )}
        </Link>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/[0.08] to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        {template.previewUrl && onPreview && (
          <button
            type="button"
            onClick={() => onPreview(template)}
            aria-label={`Zoom preview for ${template.name}`}
            title="Zoom preview"
            className="hud-label absolute right-2.5 bottom-2.5 z-10 flex cursor-pointer items-center gap-1 border border-line-strong bg-bg/95 px-2.5 py-1 text-[10px] text-ink opacity-0 shadow-xs backdrop-blur-xs transition-all duration-150 group-hover:opacity-100 hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg focus-visible:opacity-100"
          >
            <ExpandIcon className="h-3 w-3" />
            Preview
          </button>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category + Version / Verified Rail */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-(--app-ink)">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 bg-(--app)"
            />
            <span className="truncate">{template.category}</span>
          </span>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] tabular-nums text-muted">
            <span>v{template.version}</span>
            <span
              title={`Verified commit ${template.verification.commit.slice(0, 7)}`}
              className="inline-flex items-center text-emerald-700 dark:text-emerald-400"
            >
              <ShieldCheckIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Verified</span>
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-2.5 line-clamp-2 font-display text-[17px] font-medium leading-[1.2] tracking-[-0.02em] text-ink-strong">
          <Link
            href={detailHref}
            className="transition-colors hover:text-accent-ink"
          >
            {template.name}
          </Link>
        </h3>

        {/* Author + Stars */}
        <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
          <span className="truncate">
            @{template.owner}
            {template.source === "official" && (
              <span className="ml-1.5 text-(--app-ink)">· Official</span>
            )}
          </span>
          <span
            className="inline-flex shrink-0 items-center gap-1 tabular-nums"
            title={`${template.stars} stars`}
          >
            <StarIcon className="h-3 w-3 text-(--app-ink)" aria-hidden="true" />
            {template.stars}
          </span>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {template.description}
        </p>

        {/* Tags */}
        {visibleTags.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
            {visibleTags.map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="cursor-pointer border border-line bg-bg px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                >
                  {tag}
                </button>
              ) : (
                <span
                  key={tag}
                  className="border border-line bg-bg px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
                >
                  {tag}
                </span>
              ),
            )}
            {extraTagCount > 0 && (
              <span className="px-1 font-mono text-[10px] tabular-nums text-muted">
                +{extraTagCount}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Flush Architectural Action Bar */}
      <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
        <button
          type="button"
          onClick={handleCopyCommand}
          title={`Copy: ${cliCommand}`}
          aria-label={`Copy CLI command for ${template.name}`}
          className="hud-label flex cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[10px] text-ink transition-colors hover:bg-invert-bg hover:text-invert-fg focus-visible:outline-offset-[-2px]"
        >
          {copied ? (
            <CheckIcon
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <TerminalIcon
              className="h-3.5 w-3.5 text-accent-ink"
              aria-hidden="true"
            />
          )}
          <span>{copied ? "Copied" : "Copy CLI"}</span>
        </button>
        <Link
          href={detailHref}
          aria-label={`Inspect ${template.name}`}
          className="hud-label flex items-center justify-center gap-1.5 py-2.5 text-[10px] text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg focus-visible:outline-offset-[-2px]"
        >
          <span>Details</span>
          <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
