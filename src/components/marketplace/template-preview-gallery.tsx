import { Fragment } from "react";

export interface TemplatePreviewGalleryProps {
  frames: string[];
  name: string;
}

/**
 * CSS-only horizontal hover gallery: hovering a slice reveals the image
 * immediately after it (see `.template-preview-*` rules in globals.css).
 */
export function TemplatePreviewGallery({
  frames,
  name,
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
    </div>
  );
}
