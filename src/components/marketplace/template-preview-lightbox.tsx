"use client";

import { XIcon } from "lucide-react";
import { useEffect } from "react";
import type { MarketplaceTemplate } from "@/lib/marketplace/types";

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
        className="fixed inset-0 bg-black/85"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-full flex-col items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="flex h-8 w-8 cursor-pointer items-center justify-center self-end border border-line-strong bg-bg text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
        >
          <XIcon className="h-4 w-4" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={template.previewUrl}
          alt={`${template.name} rendered page preview`}
          className="max-h-[calc(100vh-8rem)] w-auto border border-line-strong bg-white object-contain shadow-xl"
        />
      </div>
    </div>
  );
}
