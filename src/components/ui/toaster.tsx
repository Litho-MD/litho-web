"use client";

import { useSyncExternalStore } from "react";
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  InfoIcon,
  XIcon,
} from "lucide-react";
import { twMerge } from "tailwind-merge";

export type ToastTone = "info" | "success" | "error";

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

type Listener = () => void;

const EMPTY_TOASTS: ToastItem[] = [];
let items: ToastItem[] = EMPTY_TOASTS;
const listeners = new Set<Listener>();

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

function pushToast(message: string, tone: ToastTone, durationMs = 3600) {
  const id = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  items = [...items, { id, message, tone }];
  emit();
  if (durationMs > 0) {
    setTimeout(() => dismissToast(id), durationMs);
  }
  return id;
}

export function dismissToast(id: string) {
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

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed flex flex-col gap-2"
      style={{ top: offsetTop, right: offsetRight, zIndex }}
    >
      {list.map((item) => {
        const Icon =
          item.tone === "success"
            ? CheckCircle2Icon
            : item.tone === "error"
              ? CircleAlertIcon
              : InfoIcon;
        const iconColor =
          item.tone === "success"
            ? "text-emerald-400"
            : item.tone === "error"
              ? "text-red-400"
              : "text-ui-accent-ink";

        return (
          <div
            key={item.id}
            className="animate-toast-in liquid-glass pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-[3px] px-3 py-2.5 text-xs text-base-fg shadow-xl"
          >
            <Icon className={twMerge("h-4 w-4 shrink-0", iconColor)} />
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(item.id)}
              className="cursor-pointer rounded-[3px] p-0.5 text-base-fg/50 transition-colors hover:text-base-fg"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
