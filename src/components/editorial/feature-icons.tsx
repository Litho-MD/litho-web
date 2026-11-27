"use client";

import { useEffect, useId, useRef } from "react";

export interface FeatureIconProps {
  className?: string;
}

/* ===================== EXACT LOOPSII EASING & SHARED CLOCK ===================== */
type EaseFn = (t: number) => number;

function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn {
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const derivX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = derivX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    if (u < 0 || u > 1 || Number.isNaN(u)) {
      let lo = 0;
      let hi = 1;
      u = x;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) * 0.5;
        if (sampleX(mid) < x) lo = mid;
        else hi = mid;
        u = mid;
      }
    }
    return sampleY(u);
  };
}

const FRAME = 1 / 30;
const aeOut = cubicBezier(0.33, 0, 0.25, 1);
const aeInOut = cubicBezier(0.33, 0, 0.67, 1);
const aeIn = cubicBezier(0.75, 0, 0.67, 1);
const aeSine = cubicBezier(0.25, 0, 0.75, 1);
const aeStrong = cubicBezier(0.75, 0, 0.83, 1);
const hubA = cubicBezier(0.75, 0, 0.83, 0.76);
const hubB = cubicBezier(0.17, 0.13, 0, 1);
const hubC = cubicBezier(0.75, 0, 0, 1);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

function applyDrawSvg(path: SVGPathElement, totalLen: number, aPct: number, bPct: number) {
  const s = (Math.min(aPct, bPct) / 100) * totalLen;
  const e = (Math.max(aPct, bPct) / 100) * totalLen;
  const len = e - s;
  if (len <= 0.05) {
    path.style.strokeDasharray = `0px, ${(totalLen + 4).toFixed(2)}px`;
    path.style.strokeDashoffset = "0px";
  } else {
    path.style.strokeDasharray = `${len.toFixed(2)}px, ${(totalLen + 4).toFixed(2)}px`;
    path.style.strokeDashoffset = `${(-s).toFixed(2)}px`;
  }
}

interface LayerNode {
  el: SVGGElement;
  x: number;
  y: number;
  r: number;
  sx: number;
  sy: number;
  apply: () => void;
}

function makeLayer(el: SVGGElement): LayerNode {
  const d = el.dataset;
  const node: LayerNode = {
    el,
    x: Number(d.x ?? 0),
    y: Number(d.y ?? 0),
    r: Number(d.r ?? 0),
    sx: Number(d.sx ?? 1),
    sy: Number(d.sy ?? 1),
    apply() {
      el.setAttribute(
        "transform",
        `translate(${node.x.toFixed(3)} ${node.y.toFixed(3)}) rotate(${node.r.toFixed(3)}) scale(${node.sx.toFixed(4)} ${node.sy.toFixed(4)})`,
      );
    },
  };
  return node;
}

function getLayer(svg: SVGSVGElement, name: string): LayerNode | null {
  const el = svg.querySelector<SVGGElement>(`[data-l="${name}"]`);
  return el ? makeLayer(el) : null;
}

function getLayers(svg: SVGSVGElement, selector: string): LayerNode[] {
  return Array.from(svg.querySelectorAll<SVGGElement>(selector)).map(makeLayer);
}

type TickCallback = (elapsedSec: number) => void;

// Single shared rAF loop across all visible FeatureIcon SVGs
const activeTicks = new Set<TickCallback>();
let sharedRafId = 0;
let sharedStartMs = 0;

function runSharedClock(now: number) {
  sharedRafId = 0;
  if (activeTicks.size === 0) return;
  if (!sharedStartMs) sharedStartMs = now;
  const elapsedSec = (now - sharedStartMs) / 1000;
  for (const fn of activeTicks) {
    fn(elapsedSec);
  }
  sharedRafId = requestAnimationFrame(runSharedClock);
}

function subscribeTick(fn: TickCallback) {
  activeTicks.add(fn);
  if (!sharedRafId) {
    sharedRafId = requestAnimationFrame(runSharedClock);
  }
}

function unsubscribeTick(fn: TickCallback) {
  activeTicks.delete(fn);
  if (activeTicks.size === 0 && sharedRafId) {
    cancelAnimationFrame(sharedRafId);
    sharedRafId = 0;
  }
}

type IconKind =
  | "reusable"
  | "final-invoice"
  | "follow-ups"
  | "agreements"
  | "todays-plate"
  | "deliverables"
  | "deposit-invoice"
  | "client-portal"
  | "gantt"
  | "meetings-hub"
  | "ai-meeting"
  | "time-tracking"
  | "dictation"
  | "qa-change-log"
  | "earnings-forecast"
  | "capacity-check"
  | "retro-notes"
  | "pipeline";

function createAnimator(svg: SVGSVGElement, kind: IconKind): TickCallback | null {
  switch (kind) {
    case "reusable":
    case "final-invoice":
    case "follow-ups": {
      const layer = getLayer(svg, "Vector");
      if (!layer) return null;
      return (t) => {
        layer.r = (t * 69) % 360;
        layer.apply();
      };
    }

    case "agreements": {
      const path = svg.querySelector<SVGPathElement>("[data-trim] path");
      if (!path) return null;
      const totalLen = path.getTotalLength();
      const d1 = 36.67 * FRAME;
      const d2 = 18.33 * FRAME;
      const cycle = d1 + d2;
      return (t) => {
        const local = t % cycle;
        if (local < d1) {
          applyDrawSvg(path, totalLen, 0, 100 * aeOut(local / d1));
        } else {
          applyDrawSvg(path, totalLen, 100 * aeOut((local - d1) / d2), 100);
        }
      };
    }

    case "todays-plate": {
      const path = svg.querySelector<SVGPathElement>("[data-trim] path");
      if (!path) return null;
      const totalLen = path.getTotalLength();
      const d1 = 25.1 * FRAME;
      const d2 = 26.9 * FRAME;
      const cycle = d1 + d2;
      return (t) => {
        const local = t % cycle;
        if (local < d1) {
          applyDrawSvg(path, totalLen, 100 * (1 - aeSine(local / d1)), 100);
        } else {
          applyDrawSvg(path, totalLen, 0, 100 * (1 - aeOut((local - d1) / d2)));
        }
      };
    }

    case "deliverables": {
      const path = svg.querySelector<SVGPathElement>("[data-trim] path");
      if (!path) return null;
      const totalLen = path.getTotalLength();
      const d1 = 25.44 * FRAME;
      const d2 = 25.56 * FRAME;
      const cycle = d1 + d2;
      return (t) => {
        const local = t % cycle;
        if (local < d1) {
          applyDrawSvg(path, totalLen, 100 * (1 - aeSine(local / d1)), 100);
        } else {
          applyDrawSvg(path, totalLen, 0, 100 * (1 - aeSine((local - d1) / d2)));
        }
      };
    }

    case "deposit-invoice": {
      const layers = getLayers(svg, '[clip-path] [data-l^="Vector"]');
      if (!layers.length) return null;
      layers.sort((a, b) => a.x - b.x);
      layers.forEach((l) => {
        l.y = 121.04;
        l.r = 0;
        l.sy = 1;
      });
      const xs = [0, 36, 90, 160, 255, 349, 420, 474];
      const scales = [0.97, 1.83, 2.38, 3.18, 4.19, 3.18, 2.38, 1.83];
      const slotX = (k: number) => -589 + 509 * Math.floor(k / 8) + xs[k % 8];
      const slotS = (k: number) => scales[k % 8];
      const dur = 1;
      const cycle = dur + 23 * FRAME;
      return (t) => {
        const local = t % cycle;
        const p = local < dur ? aeOut(local / dur) : 1;
        layers.forEach((l, idx) => {
          l.x = lerp(slotX(idx), slotX(idx + 4), p);
          l.sx = lerp(slotS(idx), slotS(idx + 4), p);
          l.apply();
        });
      };
    }

    case "client-portal": {
      const children = getLayers(svg, '[data-l="Null 7"] [data-l]');
      children.sort((a, b) => a.x - b.x);
      if (children.length) {
        const base = children[0].x;
        children.forEach((c, idx) => {
          c.x = base + idx * 104.15;
          c.apply();
        });
      }
      const nullLayer = getLayer(svg, "Null 7");
      if (!nullLayer) return null;
      const dur = 104.15 / 117.8;
      return (t) => {
        const p = (t % dur) / dur;
        nullLayer.x = lerp(294.65, 398.8, p);
        nullLayer.apply();
      };
    }

    case "gantt": {
      const children = getLayers(svg, '[data-l="Null 8"] [data-l]');
      children.sort((a, b) => a.x - b.x);
      if (children.length) {
        const base = children[0].x;
        children.forEach((c, idx) => {
          c.x = base + idx * 33.43;
          c.apply();
        });
      }
      const nullLayer = getLayer(svg, "Null 8");
      if (!nullLayer) return null;
      const dur = 33.43 / 95.4;
      return (t) => {
        const p = (t % dur) / dur;
        nullLayer.x = lerp(-29.42, 4.01, p);
        nullLayer.apply();
      };
    }

    case "meetings-hub": {
      const s2 = getLayer(svg, "Shape Layer 2");
      const s3 = getLayer(svg, "Shape Layer 3");
      const s4 = getLayer(svg, "Shape Layer 4");
      if (!s2 || !s3 || !s4) return null;
      const half = 17.33 * FRAME;
      const cycle = 53 * FRAME;
      return (t) => {
        const u = Math.min(t % cycle, 2 * half);
        s2.x =
          u < half
            ? lerp(55, 93.81, hubA(clamp01(u / half)))
            : lerp(93.81, 168.8, hubB(clamp01((u - half) / half)));
        s3.x = lerp(168.8, 272.54, aeOut(clamp01((u - half) / half)));
        s4.x = lerp(-51.73, 55, hubC(clamp01((u - half) / half)));
        s2.apply();
        s3.apply();
        s4.apply();
      };
    }

    case "ai-meeting": {
      const layer = getLayer(svg, "Shape Layer 2");
      if (!layer) return null;
      const d = 18 * FRAME;
      const t2 = 27 * FRAME;
      const cycle = 53 * FRAME;
      return (t) => {
        const whole = Math.floor(t / cycle);
        const local = t % cycle;
        const p1 = aeInOut(clamp01(local / d));
        const p2 = aeInOut(clamp01((local - t2) / d));
        layer.r = (whole * 180 + p1 * 90 + p2 * 90) % 360;
        layer.apply();
      };
    }

    case "time-tracking": {
      const layer = getLayer(svg, "Time tracking");
      if (!layer) return null;
      const frames = [7, 14, 22, 29, 37, 44];
      const cycle = 52 * FRAME;
      return (t) => {
        const local = t % cycle;
        let rot = 0;
        for (let i = 0; i < frames.length; i++) {
          const start = frames[i] * FRAME;
          if (local >= start) {
            rot += 30 * clamp01((local - start) / FRAME);
          }
        }
        layer.r = rot;
        layer.apply();
      };
    }

    case "dictation": {
      const bars = Array.from(svg.querySelectorAll<SVGRectElement>("[data-bar]"));
      if (!bars.length) return null;
      const maxHeights = [48, 88, 120, 76, 40];
      const cycle = 53 * FRAME;
      return (t) => {
        const p = (t % cycle) / cycle;
        bars.forEach((bar, idx) => {
          const wave =
            0.5 + 0.5 * Math.sin(2 * Math.PI * (p * (idx % 2 ? 2 : 1) + idx * 0.23));
          const h = 22 + (maxHeights[idx] - 22) * wave;
          bar.setAttribute("height", h.toFixed(2));
          bar.setAttribute("y", ((120 - h) / 2).toFixed(2));
        });
      };
    }

    case "qa-change-log": {
      const nullLayer = getLayer(svg, "Null 12");
      if (!nullLayer) return null;
      const dur = 516.14 / 295;
      return (t) => {
        const p = (t % dur) / dur;
        nullLayer.x = lerp(130.05, 646.19, p);
        nullLayer.apply();
      };
    }

    case "earnings-forecast": {
      const nullLayer = getLayer(svg, "Null 11");
      if (!nullLayer) return null;
      const dur = 31 * FRAME;
      const cycle = dur + 22 * FRAME;
      return (t) => {
        const local = t % cycle;
        const p = local < dur ? aeStrong(local / dur) : 1;
        nullLayer.y = lerp(-60.36, 60, p);
        nullLayer.apply();
      };
    }

    case "capacity-check": {
      const nullLayer = getLayer(svg, "Null 10");
      if (!nullLayer) return null;
      const cycle = 52 * FRAME;
      return (t) => {
        const p = (t % cycle) / cycle;
        nullLayer.x = lerp(0, 254.67, p);
        nullLayer.apply();
      };
    }

    case "retro-notes": {
      const layers = getLayers(svg, "[clip-path] [data-l]").filter((l) => {
        const idx = Number(l.el.dataset.i ?? 0);
        if (idx <= 4) {
          l.el.style.display = "none";
          return false;
        }
        return true;
      });
      layers.sort((a, b) => b.x - a.x);
      const rest = layers.map((l) => ({ x: l.x, y: 48.27 }));
      const dur = 14.47 * FRAME;
      const cycle = 53 * FRAME;
      return (t) => {
        const local = t % cycle;
        layers.forEach((l, idx) => {
          const rx = rest[idx].x;
          const ry = rest[idx].y;
          const outStart = idx * 4.83 * FRAME;
          const inStart = outStart + 24 * FRAME;
          if (local < outStart) {
            l.x = rx;
            l.y = ry;
          } else if (local < outStart + dur) {
            const p = aeIn((local - outStart) / dur);
            l.x = lerp(rx, rx + 142, p);
            l.y = lerp(ry, ry + 144, p);
          } else if (local < inStart) {
            l.x = rx - 108;
            l.y = ry - 114;
          } else if (local < inStart + dur) {
            const p = aeOut((local - inStart) / dur);
            l.x = lerp(rx - 108, rx, p);
            l.y = lerp(ry - 114, ry, p);
          } else {
            l.x = rx;
            l.y = ry;
          }
          l.apply();
        });
      };
    }

    case "pipeline": {
      const specs: Array<[string, number, number]> = [
        ["l top", 0, 1],
        ["r top", 151, 1],
        ["l bottom", 0, 153],
        ["r bottom", 151, 153],
      ];
      const items = specs
        .map(([name, tx, ty]) => {
          const layer = getLayer(svg, name);
          if (!layer) return null;
          return { layer, rx: layer.x, ry: layer.y, tx, ty };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      if (!items.length) return null;
      const dur = 18.9 * FRAME;
      const backAt = 33.09 * FRAME;
      const cycle = backAt + dur + FRAME;
      return (t) => {
        const local = t % cycle;
        const outP = aeOut(clamp01(local / dur));
        const backP = aeOut(clamp01((local - backAt) / dur));
        const amt = outP - backP;
        for (const it of items) {
          it.layer.x = lerp(it.rx, it.tx, amt);
          it.layer.y = lerp(it.ry, it.ty, amt);
          it.layer.apply();
        }
      };
    }
  }
}

function useLoopsiiIcon(kind: IconKind) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tick = createAnimator(svg, kind);
    if (!tick) return;
    tick(0);

    let subscribed = false;
    const start = () => {
      if (!subscribed) {
        subscribed = true;
        subscribeTick(tick);
      }
    };
    const stop = () => {
      if (subscribed) {
        subscribed = false;
        unsubscribeTick(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start();
        else stop();
      },
      { rootMargin: "160px 240px" },
    );
    observer.observe(svg);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [kind]);

  return svgRef;
}

/* ===================== 16 LOOPSII ANIMATED FEATURE SVGS ===================== */

/** 1. Serpentine 3-tier draw ribbon (`todays-plate`) — 3-Tier Markdown. */
export function ThreeTierFlowIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("todays-plate");
  const d =
    "M117.54 -40.72 L-104.11 -40.72 C-111.53 -40.72 -117.54 -35.71 -117.54 -28.3 L-117.54 -27.2 C-117.54 -19.78 -111.53 -13.77 -104.11 -13.77 L100.12 -13.77 C107.53 -13.77 113.54 -7.76 113.54 -0.35 L113.54 0.45 C113.54 7.86 107.53 13.87 100.12 13.87 L-104.11 13.87 C-111.53 13.87 -117.54 19.88 -117.54 27.3 C-117.54 34.71 -111.53 40.72 -104.11 40.72 L117.54 40.72";

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 251 102" aria-hidden="true" className={className}>
      <g transform="translate(127.84 50.96)">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="19" strokeLinecap="butt" strokeLinejoin="miter" opacity="0.14" />
        <g data-trim="">
          <path d={d} fill="none" stroke="currentColor" strokeWidth="19" strokeLinecap="butt" strokeLinejoin="miter" />
        </g>
      </g>
    </svg>
  );
}

/** 2. Rotating 6-spoked asterisk (`reusable`) — Reusable Templates. */
export function ReusableAsteriskIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("reusable");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 152 152" aria-hidden="true" className={className}>
      <g data-l="Vector" data-x="75.96" data-y="76.51" data-r="0" data-sx="1" data-sy="1" transform="translate(75.96 76.51)">
        <path
          d="M60.62 -35 L74.8 -10.45 L28.35 16.37 L60.62 35 L46.45 59.55 L0 32.74 L0 70 L-28.35 70 L-28.35 16.37 L-60.62 35 L-74.8 10.45 L-28.35 -16.37 L-60.62 -35 L-46.45 -59.55 L0 -32.73 L0 -70 L28.35 -70 L28.35 -16.37 L60.62 -35 Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

/** 3. Rotating 6-blade geometric turbine (`final-invoice`) — LaTeX Compiler. */
export function LatexIrisIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("final-invoice");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 151 149" aria-hidden="true" className={className}>
      <g data-l="Vector" data-x="75.23" data-y="74.26" data-r="0" data-sx="1" data-sy="1" transform="translate(75.23 74.26)">
        <path
          d="M69.13 4.77 C70.73 7.54 72.06 10.39 73.15 13.29 C60.41 -2.25 40.6 -9.75 21.23 -7.21 C39.26 10.73 43.75 39.19 30.43 62.25 C28.83 65.03 27.03 67.6 25.06 70 C32.15 51.2 28.74 30.29 16.86 14.78 C10.33 39.37 -12.06 57.49 -38.7 57.49 C-41.9 57.49 -45.03 57.21 -48.09 56.71 C-28.26 53.45 -11.86 40.04 -4.37 21.99 C-28.92 28.63 -55.81 18.3 -69.13 -4.77 C-70.73 -7.54 -72.06 -10.39 -73.15 -13.29 C-60.42 2.25 -40.6 9.75 -21.24 7.21 C-39.26 -10.73 -43.75 -39.19 -30.44 -62.25 C-28.83 -65.03 -27.03 -67.6 -25.06 -70 C-32.15 -51.19 -28.75 -30.29 -16.86 -14.78 C-10.34 -39.37 12.06 -57.48 38.69 -57.48 C41.89 -57.48 45.03 -57.21 48.09 -56.71 C28.26 -53.44 11.86 -40.04 4.37 -21.99 C28.92 -28.63 55.81 -18.3 69.13 4.77 Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

/** 4. Figure-8 infinity draw loop (`deliverables`) — XMP Round-Trip. */
export function XmpInfinityIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("deliverables");
  const d =
    "M0 0.23 C0 21.49 -17.23 38.5 -38.49 38.5 C-59.75 38.5 -76.99 21.26 -76.99 0 C-76.99 -21.26 -59.75 -38.5 -38.49 -38.5 C-17.37 -38.5 -0.22 -21.52 0 -0.46 L0 -0.18 L0 0.14 C0 21.4 17.23 38.5 38.49 38.5 C59.75 38.5 76.99 21.26 76.99 0 C76.99 -21.26 59.75 -38.5 38.49 -38.5 C17.37 -38.5 0.22 -21.58 -0.01 -0.51 L0 -0.14 L0 0.23 Z";

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 189 112" aria-hidden="true" className={className}>
      <g transform="translate(93.96 56.36)">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="butt" strokeLinejoin="miter" opacity="0.14" />
        <g data-trim="">
          <path d={d} fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="butt" strokeLinejoin="miter" />
        </g>
      </g>
    </svg>
  );
}

/** 5. Four corner popping arrows (`pipeline`) — Schema Validator. */
export function SchemaArrowsIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("pipeline");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 152 154" aria-hidden="true" className={className}>
      <g data-l="r bottom" data-x="135.5" data-y="137" data-r="0" data-sx="1" data-sy="1" transform="translate(135.5 137)">
        <g transform="translate(-140 -377)">
          <g transform="translate(107.21 344.22) rotate(-45)">
            <path d="M14.36 -20.85 L-14.36 -20.85 L-14.36 20.85 L14.36 20.85 L14.36 -20.85 Z" fill="currentColor" />
          </g>
          <g transform="translate(115.74 352.74)">
            <path d="M24.26 24.26 L-24.26 24.26 L24.26 -24.26 L24.26 24.26 Z" fill="currentColor" />
          </g>
        </g>
      </g>
      <g data-l="l bottom" data-x="15.5" data-y="137" data-r="0" data-sx="1" data-sy="1" transform="translate(15.5 137)">
        <g transform="translate(-20 -377)">
          <g transform="translate(52.77 344.21) rotate(-45)">
            <path d="M20.85 -14.36 L-20.85 -14.36 L-20.85 14.36 L20.85 14.36 L20.85 -14.36 Z" fill="currentColor" />
          </g>
          <g transform="translate(44.26 352.74)">
            <path d="M-24.26 24.26 L-24.26 -24.26 L24.26 24.26 L-24.26 24.26 Z" fill="currentColor" />
          </g>
        </g>
      </g>
      <g data-l="r top" data-x="135.5" data-y="17" data-r="0" data-sx="1" data-sy="1" transform="translate(135.5 17)">
        <g transform="translate(-140 -257)">
          <g transform="translate(107.21 289.78) rotate(-45)">
            <path d="M20.85 -14.36 L-20.85 -14.36 L-20.85 14.36 L20.85 14.36 L20.85 -14.36 Z" fill="currentColor" />
          </g>
          <g transform="translate(115.74 281.26)">
            <path d="M24.26 -24.26 L24.26 24.26 L-24.26 -24.26 L24.26 -24.26 Z" fill="currentColor" />
          </g>
        </g>
      </g>
      <g data-l="l top" data-x="15.5" data-y="17" data-r="0" data-sx="1" data-sy="1" transform="translate(15.5 17)">
        <g transform="translate(-20 -257)">
          <g transform="translate(52.77 289.78) rotate(-45)">
            <path d="M14.36 -20.85 L-14.36 -20.85 L-14.36 20.85 L14.36 20.85 L14.36 -20.85 Z" fill="currentColor" />
          </g>
          <g transform="translate(44.26 281.26)">
            <path d="M-24.26 -24.26 L24.26 -24.26 L-24.26 24.26 L-24.26 -24.26 Z" fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** 6. Stadium pill with 3 choreographed circular mask cutouts (`meetings-hub`) — MCP & CLI. */
export function McpConveyorIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("meetings-hub");
  const maskId = useId();
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 110" aria-hidden="true" className={className}>
      <defs>
        <mask id={maskId}>
          <rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff" />
          <g data-l="Shape Layer 3" data-x="168.8" data-y="55" data-r="0" data-sx="1" data-sy="1" transform="translate(168.8 55)">
            <ellipse cx="0" cy="0" rx="39.62" ry="39.62" fill="#000" />
          </g>
          <g data-l="Shape Layer 2" data-x="55" data-y="55" data-r="0" data-sx="1" data-sy="1" transform="translate(55 55)">
            <ellipse cx="0" cy="0" rx="39.62" ry="39.62" fill="#000" />
          </g>
          <g data-l="Shape Layer 4" data-x="-51.73" data-y="55" data-r="0" data-sx="1" data-sy="1" transform="translate(-51.73 55)">
            <ellipse cx="0" cy="0" rx="39.62" ry="39.62" fill="#000" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <g transform="translate(111.98 55)">
          <path
            d="M56.98 -55 C87.36 -55 111.98 -30.38 111.98 0 C111.98 30.37 87.36 55 56.98 55 L0 55 L-56.98 55 C-87.36 55 -111.98 30.38 -111.98 0 C-111.98 -30.38 -87.36 -55 -56.98 -55 L0 -55 L56.98 -55 Z"
            fill="currentColor"
          />
        </g>
      </g>
    </svg>
  );
}

/** 7. 9-oval optical shifting accordion wave (`deposit-invoice`) — Split Live Preview. */
export function AccordionWaveIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("deposit-invoice");
  const clipId = useId();
  const ovalPath =
    "M-55 0 C-55 7.1 -30.37 12.86 0 12.86 C30.38 12.86 55 7.1 55 0 C55 -7.1 30.38 -12.86 0 -12.86 C-30.37 -12.86 -55 -7.1 -55 0 Z";
  const vectors: Array<[string, number, number]> = [
    ["Vector 52", -79.62, 0.97],
    ["Vector 53", -115.52, 1.83],
    ["Vector 54", -169.35, 2.38],
    ["Vector 55", -240.19, 3.18],
    ["Vector 57", -334.54, 4.19],
    ["Vector 58", -429.57, 3.18],
    ["Vector 59", -499.84, 2.38],
    ["Vector 60", -553.63, 1.83],
    ["Vector 61", -589.25, 0.97],
  ];

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 322 111" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <rect
            x="-136.08"
            y="-55.66"
            width="272.15"
            height="111.32"
            transform="translate(0.59 59.5) scale(1.18 1.08) translate(178.24 -125) translate(-42.16 120.78)"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(389 -65.5)">
          {vectors.map(([name, x, sx]) => (
            <g
              key={name}
              data-l={name}
              data-x={x}
              data-y="121.04"
              data-r="0"
              data-sx={sx}
              data-sy="1"
              transform={`translate(${x} 121.04) scale(${sx} 1)`}
            >
              <g transform="rotate(-90)">
                <path d={ovalPath} fill="currentColor" />
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

/** 8. Double-quarter-turn 4-semicircle pinwheel (`ai-meeting`) — AI-Ready Syntax. */
export function PinwheelIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("ai-meeting");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 159 160" aria-hidden="true" className={className}>
      <g data-l="Shape Layer 2" data-x="79.06" data-y="79.77" data-r="0" data-sx="1" data-sy="1" transform="translate(79.06 79.77)">
        <g transform="translate(106.45 -105.27)">
          <g transform="translate(-82.94 59.12) rotate(-0.09)">
            <path d="M-46.67 23.33 C-46.67 -2.44 -25.77 -23.33 0 -23.33 C25.77 -23.33 46.67 -2.44 46.67 23.33 L-46.67 23.33 Z" fill="currentColor" />
          </g>
          <g transform="translate(-60.1 128.73) rotate(-0.09)">
            <path d="M-23.33 -46.67 C2.44 -46.67 23.33 -25.77 23.33 0 C23.33 25.77 2.44 46.67 -23.33 46.67 L-23.33 -46.67 Z" fill="currentColor" />
          </g>
          <g transform="translate(-130.08 152) rotate(-0.09)">
            <path d="M46.67 -23.33 C46.67 2.44 25.77 23.33 0 23.33 C-25.77 23.33 -46.67 2.44 -46.67 -23.33 L46.67 -23.33 Z" fill="currentColor" />
          </g>
          <g transform="translate(-152.93 81.9) rotate(-0.09)">
            <path d="M23.33 46.67 C-2.44 46.67 -23.33 25.77 -23.33 0 C-23.33 -25.77 -2.44 -46.67 23.33 -46.67 L23.33 46.67 Z" fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** 9. Clockwork stepped opposing crescents (`time-tracking`) — Deterministic PDF. */
export function HourglassLensIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("time-tracking");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 146 146" aria-hidden="true" className={className}>
      <g data-l="Time tracking" data-x="72.88" data-y="73" data-r="0" data-sx="1" data-sy="1" transform="translate(72.88 73)">
        <g transform="translate(-90.88 -302)">
          <g transform="translate(134.34 302)">
            <path d="M-27.42 31.42 C-2.27 20.09 -2.26 -20.08 -27.42 -31.41 L-27.42 -70 C45.68 -54.9 45.72 54.88 -27.42 70 L-27.42 31.42 Z" fill="currentColor" />
          </g>
          <g transform="translate(47.42 302)">
            <path d="M27.42 -31.41 C2.27 -20.09 2.26 20.08 27.42 31.42 L27.42 70 C-45.68 54.9 -45.72 -54.88 27.42 -70 L27.42 -31.41 Z" fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** 10. Clipped marching vertical bars (`gantt`) — BibTeX Citations. */
export function MarchingBarsIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("gantt");
  const clipId = useId();
  const barPath = "M8.36 -40 L-8.36 -40 L-8.36 40 L8.36 40 L8.36 -40 Z";
  const xs = Array.from({ length: 20 }, (_, i) => -296.22 + i * 33.43);

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 315 81" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <rect
            x="-113.48"
            y="-40.17"
            width="226.97"
            height="80.35"
            transform="translate(1.67 40.5) scale(1.4 1) translate(175.83 -135) translate(-63.55 134.84)"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g data-l="Null 8" data-x="-29.42" data-y="1.65" data-r="0" data-sx="1" data-sy="1" transform="translate(-29.42 1.65)">
          {xs.map((x, idx) => (
            <g
              key={idx}
              data-l={`Vector ${idx}`}
              data-x={x.toFixed(2)}
              data-y="38.85"
              data-r="0"
              data-sx="1"
              data-sy="1"
              transform={`translate(${x.toFixed(2)} 38.85)`}
            >
              <path d={barPath} fill="currentColor" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

/** 11. Five harmonic equalizer pill bars (`dictation`) — Equations & Code. */
export function EqualizerBarsIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("dictation");
  const initial: Array<[number, number, number]> = [
    [0, 48.36, 23.27],
    [32, 44.39, 31.21],
    [64, 0.46, 119.08],
    [96, 23.75, 72.5],
    [128, 48.99, 22.01],
  ];

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 120" aria-hidden="true" className={className}>
      {initial.map(([x, y, h], idx) => (
        <rect
          key={x}
          data-bar={idx}
          x={x}
          y={y}
          width="22"
          height={h}
          rx="11"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/** 12. Clipped scrolling scalloped colonnade (`capacity-check`) — Zero Lock-In. */
export function ColonnadeScrollIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("capacity-check");
  const clipId = useId();
  const path =
    "M105.59 5.75 L105.59 -45 L147.83 -45 L147.83 26.87 L147.83 42.56 L147.83 45 L-147.83 45 L-147.83 42.56 L-147.83 26.87 L-147.83 -45 L-105.59 -45 L-105.59 5.75 C-105.59 17.41 -96.14 26.87 -84.47 26.87 C-72.81 26.87 -63.35 17.41 -63.35 5.75 L-63.35 -45 L-21.12 -45 L-21.12 5.75 C-21.12 17.41 -11.66 26.87 0 26.87 C11.66 26.87 21.12 17.41 21.12 5.75 L21.12 -45 L63.36 -45 L63.36 5.75 C63.36 17.41 72.81 26.87 84.47 26.87 C96.14 26.87 105.59 17.41 105.59 5.75 Z";

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 296 90" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <path
            d="M105.59 -45 L147.83 -45 L147.83 26.87 L147.83 42.56 L147.83 45 L-147.83 45 L-147.83 42.56 L-147.83 26.87 L-147.83 -45 L-105.59 -45 L-63.35 -45 L-21.12 -45 L21.12 -45 L63.36 -45 L105.59 -45 Z"
            transform="translate(147.83 45)"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g data-l="Null 10" data-x="0" data-y="0" data-r="0" data-sx="1" data-sy="1" transform="translate(0 0)">
          <g transform="translate(-106.84 45)">
            <path d={path} fill="currentColor" />
          </g>
          <g transform="translate(147.83 45)">
            <path d={path} fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** 13. Bold sweeping semicircular arch (`agreements`) — Sandboxed Builds. */
export function ArchSweepIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("agreements");
  const arch = "M-79 0 A79 79 0 0 1 79 0";

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 116" aria-hidden="true" className={className}>
      <g transform="translate(115 115) scale(0.97 0.97)">
        <path d={arch} fill="none" stroke="currentColor" strokeWidth="80" strokeLinecap="butt" strokeLinejoin="miter" opacity="0.14" />
        <g data-trim="">
          <path d={arch} fill="none" stroke="currentColor" strokeWidth="80" strokeLinecap="butt" strokeLinejoin="miter" />
        </g>
      </g>
    </svg>
  );
}

/** 14. Clipped interlocking crescent stream (`client-portal`) — Typed Frontmatter. */
export function CrescentStreamIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("client-portal");
  const clipId = useId();
  const crescent =
    "M-47 -58.46 C-38.06 -41.64 -20.37 -30.19 0 -30.19 C20.37 -30.19 38.06 -41.64 47 -58.46 L47 11.46 C47 37.42 25.96 58.46 0 58.46 C-25.96 58.46 -47 37.42 -47 11.46 L-47 -58.46 Z";
  const xs = [-640.37, -535.97, -431.96, -326.57, -222.16, -118.15, -14.16];

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 251 95" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <path
            d="M-46.95 -74.27 C-38.01 -57.46 -20.32 -44.77 0.05 -44.77 C20.42 -44.77 38.11 -57.46 47.05 -74.27 L47.34 142.68 C47.39 149.11 31.33 173.31 0.29 174.1 C-26.98 174.8 -46.51 151.58 -46.66 143.05 L-46.95 -74.27 Z"
            transform="translate(176.34 47.55) scale(-1.01 -1.01) rotate(-90)"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g data-l="Null 7" data-x="294.65" data-y="-81.5" data-r="0" data-sx="1" data-sy="1" transform="translate(294.65 -81.5)">
          {xs.map((x, idx) => (
            <g
              key={idx}
              data-l={`Vector ${idx}`}
              data-x={x}
              data-y="129.05"
              data-r="0"
              data-sx="-1"
              data-sy="-1"
              transform={`translate(${x} 129.05) scale(-1 -1)`}
            >
              <g transform="rotate(-90)">
                <path d={crescent} fill="currentColor" />
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

/** 15. Clipped sliding chamfered tiles (`qa-change-log`) — Registry CI Checks. */
export function ChamferBeltIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("qa-change-log");
  const clipId = useId();
  const tile =
    "M-19.05 55 L129.05 55 C129.05 -5.75 79.8 -55 19.05 -55 L-129.05 -55 C-129.05 5.75 -79.8 55 -19.05 55 Z";

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 259 112" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <path
            d="M128.97 55.04 C128.97 20.54 129.09 -56.07 129.09 -56.07 L-130.23 -55.9 L-130.19 54.8 L128.97 55.04 Z"
            transform="translate(130.05 56)"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g data-l="Null 12" data-x="130.05" data-y="56" data-r="0" data-sx="1" data-sy="1" transform="translate(130.05 56)">
          <g transform="translate(-774.21 0) scale(-1 1)">
            <path d={tile} fill="currentColor" />
          </g>
          <g transform="translate(-516.14 0)">
            <path d={tile} fill="currentColor" />
          </g>
          <g transform="translate(-258.29 0) scale(-1 1)">
            <path d={tile} fill="currentColor" />
          </g>
          <g>
            <path d={tile} fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** 16. Rotating 12-petal radial starburst (`follow-ups`) — Source Recovery. */
export function StarburstIcon({ className }: FeatureIconProps) {
  const ref = useLoopsiiIcon("follow-ups");
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 142" aria-hidden="true" className={className}>
      <g data-l="Vector" data-x="71" data-y="71" data-r="0" data-sx="1" data-sy="1" transform="translate(71 71)">
        <path
          d="M35 -8.86 C54.33 -8.86 70 -4.89 70 0 C70 4.89 54.33 8.86 35 8.86 C34.33 8.86 33.67 8.85 33.01 8.85 C33.59 9.17 34.16 9.49 34.74 9.83 C51.48 19.49 63.07 30.76 60.62 35 C58.17 39.24 42.62 34.84 25.88 25.17 C25.3 24.84 24.73 24.51 24.17 24.17 C24.51 24.73 24.84 25.3 25.17 25.88 C34.84 42.62 39.24 58.18 35 60.62 C30.76 63.07 19.49 51.48 9.83 34.74 C9.49 34.16 9.17 33.59 8.85 33.01 C8.85 33.67 8.86 34.33 8.86 35 C8.86 54.33 4.89 70 0 70 C-4.89 70 -8.86 54.33 -8.86 35 C-8.86 34.33 -8.85 33.67 -8.85 33.01 C-9.17 33.59 -9.49 34.16 -9.83 34.74 C-19.49 51.48 -30.76 63.07 -35 60.62 C-39.24 58.17 -34.84 42.62 -25.17 25.88 C-24.84 25.3 -24.51 24.73 -24.17 24.17 C-24.73 24.51 -25.3 24.84 -25.88 25.17 C-42.62 34.84 -58.18 39.24 -60.62 35 C-63.07 30.76 -51.48 19.49 -34.74 9.83 C-34.16 9.49 -33.59 9.17 -33.01 8.85 C-33.67 8.85 -34.33 8.86 -35 8.86 C-54.33 8.86 -70 4.89 -70 0 C-70 -4.89 -54.33 -8.86 -35 -8.86 C-34.33 -8.86 -33.67 -8.85 -33.01 -8.85 C-33.59 -9.17 -34.16 -9.49 -34.74 -9.83 C-51.48 -19.49 -63.07 -30.76 -60.62 -35 C-58.17 -39.24 -42.62 -34.84 -25.88 -25.17 C-25.3 -24.84 -24.73 -24.51 -24.17 -24.17 C-24.51 -24.73 -24.84 -25.3 -25.17 -25.88 C-34.84 -42.62 -39.24 -58.17 -35 -60.62 C-30.76 -63.07 -19.49 -51.48 -9.83 -34.74 C-9.49 -34.16 -9.17 -33.59 -8.85 -33.01 C-8.85 -33.67 -8.86 -34.33 -8.86 -35 C-8.86 -54.33 -4.89 -70 0 -70 C4.89 -70 8.86 -54.33 8.86 -35 C8.86 -34.33 8.85 -33.67 8.85 -33.01 C9.17 -33.59 9.49 -34.16 9.83 -34.74 C19.49 -51.48 30.76 -63.07 35 -60.62 C39.24 -58.17 34.84 -42.62 25.17 -25.88 C24.84 -25.3 24.51 -24.73 24.17 -24.17 C24.73 -24.51 25.3 -24.84 25.88 -25.17 C42.62 -34.84 58.18 -39.24 60.62 -35 C63.07 -30.76 51.48 -19.49 34.74 -9.83 C34.16 -9.49 33.59 -9.17 33.01 -8.85 C33.67 -8.85 34.33 -8.86 35 -8.86 Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
