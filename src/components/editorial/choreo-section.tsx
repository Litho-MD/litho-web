import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export interface ChoreoSectionProps {
  id: string;
  /** Short label displayed along the drafting ruler scrollbar. */
  rulerLabel?: string;
  /** Two-digit architectural index (e.g. "01"). */
  number?: string;
  /** Left sticky eyebrow title (e.g. "The Ecosystem"). */
  eyebrow?: string;
  /** Right sticky eyebrow metadata tagline. */
  tagline?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

/**
 * Architectural section frame matching getartcraft.com:
 * - Full-bleed top hairline rule (`data-draw-rule`)
 * - Centered `max-w-[1280px]` vertical hairline column container
 * - Top-left & top-right crosshair registration ticks (`.tick.tick-half`)
 * - Optional sticky 48px-offset frosted eyebrow bar (`01 / Title`)
 */
export function ChoreoSection({
  id,
  rulerLabel,
  number,
  eyebrow,
  tagline,
  className,
  innerClassName,
  children,
}: ChoreoSectionProps) {
  return (
    <section
      id={id}
      data-choreo="true"
      data-ruler-label={rulerLabel ?? eyebrow}
      className={twMerge("relative", className)}
    >
      <span
        aria-hidden="true"
        data-draw-rule="true"
        className="absolute inset-x-0 top-0 h-px origin-left bg-line"
      />
      <div
        className={twMerge(
          "relative mx-auto max-w-[1280px] border-x border-line",
          innerClassName,
        )}
      >
        <span
          aria-hidden="true"
          data-draw-tick="true"
          className="tick tick-half z-[31] -top-[5px] -left-[6px]"
        />
        <span
          aria-hidden="true"
          data-draw-tick="true"
          className="tick tick-half z-[31] -top-[5px] -right-[5px]"
        />
        {eyebrow && (
          <div
            data-draw-eyebrow="true"
            className="sticky top-12 z-30 border-y border-line bg-bg/60 backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-3 md:px-10">
              <p className="hud-label text-muted">
                {number && (
                  <>
                    <span className="text-faint">{number}</span>
                    <span aria-hidden="true" className="mx-2 text-faint">
                      /
                    </span>
                  </>
                )}
                {eyebrow}
              </p>
              {tagline && (
                <p className="hud-label hidden text-faint sm:block">
                  {tagline}
                </p>
              )}
            </div>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
