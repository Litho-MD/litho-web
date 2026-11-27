import { twMerge } from "tailwind-merge";

export function Kbd({
  keys,
  className,
}: {
  keys: string[];
  className?: string;
}) {
  return (
    <span className={twMerge("inline-flex items-center gap-0.5", className)}>
      {keys.map((token, i) => (
        <kbd
          key={`${token}-${i}`}
          className="inline-flex min-w-[1.4em] items-center justify-center rounded-[3px] border border-ui-controls-border bg-base-fg/10 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-base-fg/90"
        >
          {token}
        </kbd>
      ))}
    </span>
  );
}

export function KbdBindings({ bindings }: { bindings: string[][] }) {
  if (!bindings.length) {
    return (
      <span className="text-[11px] italic text-base-fg/40">Unbound</span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      {bindings.map((binding, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && <span className="text-[11px] text-base-fg/40">/</span>}
          <Kbd keys={binding} />
        </span>
      ))}
    </span>
  );
}
