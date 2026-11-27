import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

/**
 * Brutalist framed container with corner registration marks (from ArtCraft's
 * `.frame-corner-mark` pattern). Ready for Editor canvases, Marketplace empty
 * states, and Docs callout frames.
 */
export function SectionFrame({
  children,
  className,
  showMarks = true,
}: {
  children: ReactNode;
  className?: string;
  showMarks?: boolean;
}) {
  return (
    <div
      className={twMerge(
        "relative border border-ui-border bg-ui-card p-6",
        className,
      )}
    >
      {showMarks && (
        <>
          <span className="frame-corner-mark left-0 top-0" aria-hidden="true" />
          <span className="frame-corner-mark right-0 top-0" aria-hidden="true" />
          <span
            className="frame-corner-mark bottom-0 left-0"
            aria-hidden="true"
          />
          <span
            className="frame-corner-mark bottom-0 right-0"
            aria-hidden="true"
          />
        </>
      )}
      {children}
    </div>
  );
}

export function EmptyState({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <SectionFrame
      className={twMerge(
        "mx-auto flex max-w-2xl flex-col items-start gap-3 p-8",
        className,
      )}
    >
      {eyebrow && <p className="hud-label text-ui-accent-ink">{eyebrow}</p>}
      <h2 className="font-display text-2xl tracking-tight text-base-fg">
        {title}
      </h2>
      {description && (
        <p className="text-sm leading-relaxed text-base-fg/70">{description}</p>
      )}
      {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
    </SectionFrame>
  );
}

export function ScrollArea({
  children,
  className,
  subtle = false,
}: {
  children: ReactNode;
  className?: string;
  subtle?: boolean;
}) {
  return (
    <div
      className={twMerge(
        "overflow-y-auto",
        subtle && "promptbox-scrollbar",
        className,
      )}
    >
      {children}
    </div>
  );
}
