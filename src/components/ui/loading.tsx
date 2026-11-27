import { LoaderCircleIcon } from "lucide-react";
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
