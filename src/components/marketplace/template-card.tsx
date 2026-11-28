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
        "group relative flex h-full flex-col bg-bg transition-colors hover:bg-bg-raised",
        template.appClass,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-(--app) transition-transform duration-300 group-hover:scale-x-100"
      />

      {/* A4 Portrait Sheet Preview */}
      <div className="bg-dots relative flex items-center justify-center border-b border-line px-5 py-6">
        <Link
          href={detailHref}
          aria-label={`Open ${template.name}`}
          className="block aspect-[210/297] w-full max-w-[210px] overflow-hidden border border-line-strong bg-white shadow-[0_8px_22px_rgba(0,0,0,0.09)] transition-transform duration-300 ease-out group-hover:-translate-y-1"
        >
          {template.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={template.previewUrl}
              alt={`${template.name} page 1 preview`}
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-bg-raised">
              <span className="font-display text-3xl tracking-[-0.04em] text-(--app-ink)">
                {initials(template.name)}
              </span>
            </div>
          )}
        </Link>

        {template.previewUrl && onPreview && (
          <button
            type="button"
            onClick={() => onPreview(template)}
            aria-label={`Zoom preview for ${template.name}`}
            title="Zoom preview"
            className="hud-label absolute right-2.5 bottom-2.5 flex cursor-pointer items-center gap-1 border border-line-strong bg-bg/95 px-2 py-1 text-[10px] text-ink opacity-0 transition-opacity group-hover:opacity-100 hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg focus-visible:opacity-100"
          >
            <ExpandIcon className="h-3 w-3" />
            Zoom
          </button>
        )}
      </div>

      {/* Minimal, Scannable Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-medium leading-snug tracking-[-0.02em] text-ink-strong">
              <Link
                href={detailHref}
                className="transition-colors hover:text-accent-ink"
              >
                {template.name}
              </Link>
            </h3>
            <p className="mt-0.5 truncate font-mono text-[11px] text-faint">
              {template.category} · @{template.owner}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[11px] text-muted">
            <span
              className="inline-flex items-center gap-0.5"
              title={`${template.stars} stars`}
            >
              <StarIcon className="h-3 w-3 text-(--app-ink)" />
              {template.stars}
            </span>
            <span
              title={`Verified commit ${template.verification.commit.slice(0, 7)}`}
            >
              <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
            </span>
          </div>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
          {template.description}
        </p>

        {/* Compact Footer Rail */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex min-w-0 items-center gap-1 overflow-hidden">
            {template.tags.slice(0, 2).map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="cursor-pointer truncate border border-line bg-bg-sunken px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                >
                  {tag}
                </button>
              ) : (
                <span
                  key={tag}
                  className="truncate border border-line bg-bg-sunken px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
                >
                  {tag}
                </span>
              ),
            )}
          </div>

          <div className="flex shrink-0 items-stretch border border-line bg-bg-raised">
            <button
              type="button"
              onClick={handleCopyCommand}
              title={`Copy: ${cliCommand}`}
              aria-label={`Copy CLI command for ${template.name}`}
              className="flex h-7 cursor-pointer items-center gap-1 border-r border-line px-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              {copied ? (
                <CheckIcon className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <TerminalIcon className="h-3 w-3 text-accent-ink" />
              )}
              <span>{copied ? "Copied" : "CLI"}</span>
            </button>
            <Link
              href={detailHref}
              title={`Inspect ${template.name}`}
              aria-label={`Inspect ${template.name}`}
              className="flex h-7 w-7 items-center justify-center text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
