import type Lenis from "lenis";

export const NAV_H = 48;
export const DISPLAY_WEIGHT = 620;
export const DISPLAY_STRETCH = 118;
export const WORDMARK_WEIGHT = 750;
export const WORDMARK_STRETCH = 125;

/**
 * Routes where full-viewport app shells own their own internal scroll containers
 * or side rails (Editor, Fumadocs, Marketplace), so SmoothScroll and RulerScrollbar stay out of the way.
 */
export const SCROLL_EXCLUDED_PREFIXES: readonly string[] = [
  "/editor",
  "/download",
  "/docs",
  "/marketplace",
];

export function isScrollExcludedRoute(pathname: string | null): boolean {
  if (typeof window !== "undefined") {
    const host = window.location.hostname.toLowerCase();
    if (
      host.startsWith("docs.") ||
      host.startsWith("editor.") ||
      host.startsWith("download.") ||
      host.startsWith("marketplace.")
    ) {
      return true;
    }
  }
  if (!pathname) return false;
  return SCROLL_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export const lenisRef: { current: Lenis | null } = { current: null };

export const rulerZoom = {
  target: 0,
  p: 0,
  dragging: false,
};

export const railOccupancy: {
  spans: Array<{ top: number; bottom: number; k: number }>;
} = {
  spans: [],
};

export interface WordMetrics {
  adv: number[];
  cum: number[];
  total: number;
}

export const heroWordmark: {
  ready: boolean;
  forming: boolean;
  els: HTMLElement[];
  baseX: number[];
  baseDocY: number[];
  fontPx: number;
  metrics: WordMetrics;
} = {
  ready: false,
  forming: false,
  els: [],
  baseX: [],
  baseDocY: [],
  fontPx: 0,
  metrics: { adv: [], cum: [], total: 0 },
};

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function rulerMap(vh: number, edgePad: number) {
  const base = NAV_H + edgePad;
  const span = Math.max(1, vh - NAV_H - edgePad * 2);
  return {
    base,
    span,
    drift(progress: number) {
      return base + progress * (span - vh);
    },
  };
}
