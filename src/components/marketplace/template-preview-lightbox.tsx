"use client";

import { ArrowUpRightIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import {
  shortCommit,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";

export function TemplatePreviewLightbox({
  template,
  onClose,
}: {
  template: MarketplaceTemplate | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!template) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [template, onClose]);

  if (!template || !template.previewUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${template.name} page preview`}
    >
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col border border-line-strong bg-bg shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-line bg-bg-raised px-5 py-3">
          <div className="min-w-0">
            <p className="hud-label truncate text-accent-ink">
              {template.category} · v{template.version} ·{" "}
              {shortCommit(template.commit)}
            </p>
            <h3 className="mt-0.5 truncate font-display text-lg text-ink-strong">
              {template.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-stretch gap-2">
            <Link
              href={`/marketplace/${encodeURIComponent(template.id)}`}
              onClick={onClose}
              className="hud-label inline-flex items-center gap-1.5 border border-line bg-bg px-3 py-1.5 text-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
            >
              Details
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-line bg-bg text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-dots flex flex-1 items-center justify-center overflow-auto p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={template.previewUrl}
            alt={`${template.name} rendered page preview`}
            className="max-h-[72vh] w-auto border border-line-strong bg-white object-contain shadow-xl"
          />
        </div>
      </div>
    </div>
  );
}
