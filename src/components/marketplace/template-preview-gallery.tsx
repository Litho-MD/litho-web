"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/icons/streamline-sharp";
import { Fragment, useState } from "react";

export interface TemplatePreviewGalleryProps {
  frames: string[];
  name: string;
  showHint?: boolean;
}

/** Desktop: CSS hover slices. Touch: native range input for tap-and-drag. */
export function TemplatePreviewGallery({
  frames,
  name,
  showHint = false,
}: TemplatePreviewGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (frames.length === 0) return null;
  if (frames.length === 1) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={frames[0]}
        alt={`${name} page 1 preview`}
        loading="lazy"
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <div className="template-preview-gallery absolute inset-0">
      {frames.map((src, index) => (
        <Fragment key={`${src}-${index}`}>
          <span
            aria-hidden="true"
            className={`template-preview-zone${index === activeIndex ? " template-preview-zone-active" : ""}`}
            style={{ left: `${(index * 100) / frames.length}%`, width: `${100 / frames.length}%` }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={index === 0 ? `${name} preview` : ""}
            aria-hidden={index > 0 ? true : undefined}
            loading="lazy"
            decoding="async"
            className={`template-preview-frame${index === 0 ? " template-preview-frame-active" : ""}${index === activeIndex ? " template-preview-frame-selected" : ""}`}
          />
        </Fragment>
      ))}

      <input
        type="range"
        min={0}
        max={frames.length - 1}
        value={activeIndex}
        onChange={(e) => setActiveIndex(Number(e.target.value))}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        aria-label={`Browse ${name} preview pages`}
        aria-valuetext={`Page ${activeIndex + 1} of ${frames.length}`}
        className="template-preview-scrubber focus-visible:opacity-100"
      />

      {showHint && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="hud-label template-preview-hint-flash inline-flex items-center gap-1.5 bg-bg/95 px-2.5 py-1 text-[10px] text-ink">
            <ChevronLeftIcon className="h-3 w-3" />
            <span className="template-preview-hint-hover">Hover left / right</span>
            <span className="template-preview-hint-touch">Tap or drag pages</span>
            <ChevronRightIcon className="h-3 w-3" />
          </span>
        </span>
      )}
    </div>
  );
}
