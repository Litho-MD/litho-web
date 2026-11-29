"use client";

import { type CSSProperties, useSyncExternalStore } from "react";
import { CheckIcon, CircleAlertIcon, InfoIcon, XIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";

export type ToastTone = "info" | "success" | "error";

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
  durationMs: number;
}

type Listener = () => void;

const EMPTY_TOASTS: ToastItem[] = [];
const MAX_VISIBLE_TOASTS = 4;

interface TimerState {
  timerId: ReturnType<typeof setTimeout> | null;
  remainingMs: number;
  startedAt: number;
}

let items: ToastItem[] = EMPTY_TOASTS;
const listeners = new Set<Listener>();
const timers = new Map<string, TimerState>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return items;
}

function getServerSnapshot() {
  return EMPTY_TOASTS;
}

function clearTimer(id: string) {
  const state = timers.get(id);
  if (state?.timerId) {
    clearTimeout(state.timerId);
  }
  timers.delete(id);
}

function startTimer(id: string, durationMs: number) {
  if (durationMs <= 0) return;
  clearTimer(id);
  const timerId = setTimeout(() => dismissToast(id), durationMs);
  timers.set(id, {
    timerId,
    remainingMs: durationMs,
    startedAt: Date.now(),
  });
}

function pauseTimer(id: string) {
  const state = timers.get(id);
  if (!state || !state.timerId) return;
  clearTimeout(state.timerId);
  const elapsed = Date.now() - state.startedAt;
  state.timerId = null;
  state.remainingMs = Math.max(0, state.remainingMs - elapsed);
}

function resumeTimer(id: string) {
  const state = timers.get(id);
  if (!state || state.timerId) return;
  if (state.remainingMs <= 0) {
    dismissToast(id);
    return;
  }
  state.startedAt = Date.now();
  state.timerId = setTimeout(() => dismissToast(id), state.remainingMs);
}

function pushToast(message: string, tone: ToastTone, durationMs = 3600) {
  const id = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const next = [...items, { id, message, tone, durationMs }];
  if (next.length > MAX_VISIBLE_TOASTS) {
    const evicted = next.splice(0, next.length - MAX_VISIBLE_TOASTS);
    for (const old of evicted) clearTimer(old.id);
  }
  items = next;
  emit();
  startTimer(id, durationMs);
  return id;
}

export function dismissToast(id: string) {
  clearTimer(id);
  const next = items.filter((item) => item.id !== id);
  if (next.length !== items.length) {
    items = next;
    emit();
  }
}

export const toast = {
  info: (message: string, durationMs?: number) =>
    pushToast(message, "info", durationMs),
  success: (message: string, durationMs?: number) =>
    pushToast(message, "success", durationMs),
  error: (message: string, durationMs?: number) =>
    pushToast(message, "error", durationMs),
  dismiss: dismissToast,
};

const TONE_STYLES: Record<
  ToastTone,
  {
    accentBar: string;
    iconBox: string;
    Icon: typeof CheckIcon;
  }
> = {
  success: {
    accentBar: "bg-emerald-600 dark:bg-emerald-400",
    iconBox:
      "border-emerald-600/35 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-400",
    Icon: CheckIcon,
  },
  error: {
    accentBar: "bg-danger",
    iconBox: "border-danger/35 bg-danger/10 text-danger",
    Icon: CircleAlertIcon,
  },
  info: {
    accentBar: "bg-accent",
    iconBox: "border-accent/35 bg-accent/10 text-accent-ink",
    Icon: InfoIcon,
  },
};

export function Toaster({
  offsetTop = 70,
  offsetRight = 12,
  zIndex = 9999,
}: {
  offsetTop?: number;
  offsetRight?: number;
  zIndex?: number;
}) {
  const list = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (list.length === 0) return null;

  const regionStyle = {
    top: offsetTop,
    "--toast-right": `${offsetRight}px`,
    zIndex,
  } as CSSProperties;

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 flex w-[calc(100vw-2rem)] max-w-[380px] flex-col gap-2 md:right-[var(--toast-right)]"
      style={regionStyle}
    >
      {list.map((item) => {
        const { accentBar, iconBox, Icon } = TONE_STYLES[item.tone];
        const isError = item.tone === "error";

        return (
          <div
            key={item.id}
            role={isError ? "alert" : "status"}
            aria-live={isError ? "assertive" : "polite"}
            onMouseEnter={() => pauseTimer(item.id)}
            onMouseLeave={() => resumeTimer(item.id)}
            onFocus={() => pauseTimer(item.id)}
            onBlur={() => resumeTimer(item.id)}
            className="animate-toast-in group pointer-events-auto relative flex items-stretch overflow-hidden border border-line-strong bg-bg-raised text-ink shadow-[0_12px_32px_rgba(16,16,20,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
          >
            {/* Top 2px tone bar with subtle countdown sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-line/40"
            />
            <span
              aria-hidden="true"
              style={
                item.durationMs > 0
                  ? { animationDuration: `${item.durationMs}ms` }
                  : undefined
              }
              className={twMerge(
                "pointer-events-none absolute inset-x-0 top-0 h-[2px]",
                accentBar,
                item.durationMs > 0 &&
                  "animate-toast-progress group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]",
              )}
            />

            {/* Message area */}
            <div className="flex min-w-0 flex-1 items-start gap-2.5 px-3.5 py-3">
              <span
                aria-hidden="true"
                className={twMerge(
                  "mt-px flex h-5 w-5 shrink-0 items-center justify-center border",
                  iconBox,
                )}
              >
                <Icon className="h-3 w-3" />
              </span>
              <p className="min-w-0 flex-1 break-words text-[13px] leading-snug text-ink-strong">
                {item.message}
              </p>
            </div>

            {/* Flush architectural dismiss button */}
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(item.id)}
              className="flex w-9 shrink-0 cursor-pointer items-center justify-center border-l border-line bg-bg text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg focus-visible:outline-offset-[-2px]"
            >
              <XIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
