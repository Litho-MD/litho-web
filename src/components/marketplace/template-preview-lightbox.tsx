"use client";

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "@/components/icons/streamline-sharp";
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  getPreviewFrames,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";

interface TemplatePreviewLightboxProps {
  template: MarketplaceTemplate | null;
  onClose: () => void;
  initialIndex?: number;
}

export function TemplatePreviewLightbox(props: TemplatePreviewLightboxProps) {
  // Remount when the template or requested page changes so the active frame
  // starts from `initialIndex` without setting state inside an effect.
  const key = `${props.template?.id ?? "closed"}:${props.initialIndex ?? 0}`;
  return <TemplatePreviewLightboxInner key={key} {...props} />;
}

function TemplatePreviewLightboxInner({
  template,
  onClose,
  initialIndex = 0,
}: TemplatePreviewLightboxProps) {
  const frames = template ? getPreviewFrames(template) : [];
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(frames.length - 1, 0)),
  );
  const isOpen = Boolean(template) && frames.length > 0;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (frames.length < 2) return;
      if (e.key === "ArrowLeft") {
        setIndex((i) => (i - 1 + frames.length) % frames.length);
      } else if (e.key === "ArrowRight") {
        setIndex((i) => (i + 1) % frames.length);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, frames.length]);

  if (!template || frames.length === 0) return null;

  const activeSrc = frames[index] ?? frames[0];
  const go = (delta: number) =>
    setIndex((i) => (i + delta + frames.length) % frames.length);

  return (
    <div
      className="fixed inset-0 z-120 flex items-center justify-center p-4 sm:p-8"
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
          src={activeSrc}
          alt={`${template.name} rendered page ${index + 1} preview`}
          className={twMerge(
            "max-h-[calc(100vh-8rem)] w-auto border border-line-strong bg-white object-contain shadow-xl",
            frames.length > 1 && "max-h-[calc(100vh-13rem)]",
          )}
        />

        {frames.length > 1 && (
          <div
            role="group"
            aria-label="Preview pages"
            className="flex items-center border border-line-strong bg-bg"
          >
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous preview page"
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <div className="flex items-center border-x border-line-strong">
              {frames.map((_, pageIndex) => (
                <button
                  key={pageIndex}
                  type="button"
                  onClick={() => setIndex(pageIndex)}
                  aria-label={`View preview page ${pageIndex + 1} of ${frames.length}`}
                  aria-current={pageIndex === index ? "page" : undefined}
                  className={twMerge(
                    "hud-label h-8 min-w-8 cursor-pointer px-2 text-[10px] tabular-nums transition-colors",
                    pageIndex === index
                      ? "bg-invert-bg text-invert-fg"
                      : "text-muted hover:bg-bg-raised hover:text-ink",
                  )}
                >
                  {pageIndex + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next preview page"
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
