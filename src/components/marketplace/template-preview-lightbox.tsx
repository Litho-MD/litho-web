"use client";

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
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
          <>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous preview page"
                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-line-strong bg-bg text-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <span className="hud-label border border-line-strong bg-bg px-2 py-0.5 text-[10px] tabular-nums text-ink">
                {index + 1} / {frames.length}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next preview page"
                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-line-strong bg-bg text-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Preview pages"
              className="flex max-w-full gap-2 overflow-x-auto"
            >
              {frames.map((src, frameIndex) => (
                <button
                  key={`${src}-${frameIndex}`}
                  type="button"
                  onClick={() => setIndex(frameIndex)}
                  aria-label={`View preview page ${frameIndex + 1} of ${frames.length}`}
                  aria-current={frameIndex === index ? "true" : undefined}
                  className={twMerge(
                    "h-12 w-9 shrink-0 cursor-pointer overflow-hidden border transition-opacity",
                    frameIndex === index
                      ? "border-accent-ink opacity-100"
                      : "border-line-strong opacity-60 hover:opacity-100",
                  )}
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
          </>
        )}
      </div>
    </div>
  );
}
