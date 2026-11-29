import { LoaderCircleIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";

export function LoadingSpinner({
  className,
  label = "Loading",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center">
      <LoaderCircleIcon
        className={twMerge("h-4 w-4 animate-spin text-base-fg/70", className)}
      />
    </span>
  );
}

export function LoadingDots({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={twMerge(
        "flex h-5 items-center justify-center px-4",
        className,
      )}
    >
      <div className="dot-typing" />
    </div>
  );
}

export function LoadingBar({
  progress,
  className,
}: {
  progress?: number;
  className?: string;
}) {
  const clamped =
    progress === undefined ? undefined : Math.max(0, Math.min(100, progress));

  return (
    <div
      className={twMerge(
        "h-0.5 w-full overflow-hidden bg-ui-controls",
        className,
      )}
    >
      <div
        className={twMerge(
          "h-full bg-primary transition-all duration-200",
          clamped === undefined && "w-1/3 animate-shimmer",
        )}
        style={clamped !== undefined ? { width: `${clamped}%` } : undefined}
      />
    </div>
  );
}

export function Shimmer({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={twMerge(
        "animate-shimmer border border-ui-border bg-ui-card",
        className,
      )}
    />
  );
}

export function PageLoading({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={twMerge(
        "relative mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center border-x border-line bg-bg px-6 py-24 md:px-10",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="tick z-20 -top-[6px] -left-[6px]"
      />
      <span
        aria-hidden="true"
        className="tick z-20 -top-[6px] -right-[6px]"
      />

      {/* Indeterminate hairline sweep along the top rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-line/40"
      >
        <div className="animate-loading-sweep h-full w-1/3 bg-accent" />
      </div>

      {/* Minimal 3-square Litho pulse + label */}
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex items-center gap-1">
          <span className="animate-loading-step h-1.5 w-1.5 bg-accent" />
          <span
            className="animate-loading-step h-1.5 w-1.5 bg-ink"
            style={{ animationDelay: "160ms" }}
          />
          <span
            className="animate-loading-step h-1.5 w-1.5 bg-ink"
            style={{ animationDelay: "320ms" }}
          />
        </span>
        <p className="hud-label text-muted">{label}</p>
      </div>
    </div>
  );
}
