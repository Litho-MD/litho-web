import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/icons/streamline-sharp";
import { Fragment } from "react";

export interface TemplatePreviewGalleryProps {
  frames: string[];
  name: string;
  showHint?: boolean;
}

/**
 * CSS-only horizontal hover gallery: hovering a slice reveals the image
 * immediately after it (see `.template-preview-*` rules in globals.css).
 */
export function TemplatePreviewGallery({
  frames,
  name,
  showHint = false,
}: TemplatePreviewGalleryProps) {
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
            className="template-preview-zone"
            style={{
              left: `${(index * 100) / frames.length}%`,
              width: `${100 / frames.length}%`,
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={index === 0 ? `${name} preview` : ""}
            aria-hidden={index > 0 ? true : undefined}
            loading="lazy"
            decoding="async"
            className={
              index === 0
                ? "template-preview-frame template-preview-frame-active"
                : "template-preview-frame"
            }
          />
        </Fragment>
      ))}
      {showHint && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <span className="hud-label template-preview-hint-flash inline-flex items-center gap-1.5 bg-bg/95 px-2.5 py-1 text-[10px] text-ink">
            <ChevronLeftIcon className="h-3 w-3" />
            Hover left / right
            <ChevronRightIcon className="h-3 w-3" />
          </span>
        </span>
      )}
    </div>
  );
}
