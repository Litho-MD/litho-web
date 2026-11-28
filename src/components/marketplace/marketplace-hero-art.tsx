"use client";

import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

interface ArtPreset {
  name: string;
  render: (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    ink: string,
    accent: string,
  ) => void;
}

const PRESETS: readonly ArtPreset[] = [
  {
    name: "FOLIO",
    render(ctx, w, h, t, ink, accent) {
      // Undulating lithographic sheet manifold of fine stipple points
      const cols = 72;
      const rows = 44;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const scale = Math.min(w, h) * 0.42;

      for (let r = 0; r < rows; r += 1) {
        const v = (r / (rows - 1)) * 2 - 1;
        for (let c = 0; c < cols; c += 1) {
          const u = (c / (cols - 1)) * 2 - 1;
          const wave =
            Math.sin(u * 3.1 + t * 0.9) * 0.24 +
            Math.cos(v * 2.7 - t * 0.65) * 0.19 +
            Math.sin((u + v) * 4.2 + t * 0.5) * 0.08;

          // Isometric-like projection tilted into a floating portrait folio
          const x3 = u * 0.72;
          const y3 = v * 0.96;
          const z3 = wave;

          const rot = Math.sin(t * 0.25) * 0.28 + 0.42;
          const rx = x3 * Math.cos(rot) - z3 * Math.sin(rot);
          const rz = x3 * Math.sin(rot) + z3 * Math.cos(rot);
          const persp = 1.6 / (2.35 - rz * 0.65);

          const px = cx + rx * scale * persp;
          const py = cy + (y3 * 0.88 - z3 * 0.36) * scale * persp;

          const crest = wave > 0.27;
          const alpha = Math.max(0.08, Math.min(0.88, (persp - 0.55) * 1.15));
          ctx.globalAlpha = crest ? Math.min(0.95, alpha + 0.25) : alpha * 0.68;
          ctx.fillStyle = crest ? accent : ink;
          const size = crest ? 1.55 : 1.15;
          ctx.fillRect(px, py, size, size);
        }
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    name: "DRIFT",
    render(ctx, w, h, t, ink, accent) {
      // Sweeping parametric particle veil inspired by algorithmic plotter studies
      const count = 2600;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const s = Math.min(w, h) * 0.34;

      for (let i = 0; i < count; i += 1) {
        const p = i / count;
        const a = p * Math.PI * 26 + t * 0.35;
        const k = Math.sin(p * Math.PI * 5 - t * 0.45);
        const r = (0.28 + 0.72 * Math.sin(p * Math.PI)) * (1 + 0.32 * k);

        const x3 = Math.cos(a) * r * Math.sin(p * Math.PI * 2 + t * 0.2);
        const y3 = (p * 2 - 1) * 1.18 + Math.sin(a * 0.5 + t * 0.5) * 0.22;
        const z3 = Math.sin(a) * r;

        const persp = 1.7 / (2.4 - z3 * 0.65);
        const px = cx + x3 * s * persp;
        const py = cy + y3 * s * 0.85 * persp;

        const highlight = i % 17 === 0 && z3 > 0.2;
        ctx.globalAlpha = highlight
          ? 0.92
          : Math.max(0.07, (z3 + 1.1) * 0.34);
        ctx.fillStyle = highlight ? accent : ink;
        ctx.fillRect(px, py, highlight ? 1.7 : 1.1, highlight ? 1.7 : 1.1);
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    name: "IRIS",
    render(ctx, w, h, t, ink, accent) {
      // Concentric harmonic aperture & litho plate rosette
      const rings = 22;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.41;

      for (let ring = 1; ring <= rings; ring += 1) {
        const frac = ring / rings;
        const pts = 84;
        const isAccentRing = ring === 8 || ring === 16;

        ctx.beginPath();
        for (let i = 0; i <= pts; i += 1) {
          const theta = (i / pts) * Math.PI * 2;
          const mod =
            1 +
            0.14 * Math.sin(theta * 5 + t * 0.7 + frac * 4.5) +
            0.07 * Math.cos(theta * 9 - t * 0.5);
          const r = frac * maxR * mod;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isAccentRing ? accent : ink;
        ctx.globalAlpha = isAccentRing ? 0.75 : 0.14 + frac * 0.22;
        ctx.lineWidth = isAccentRing ? 1.15 : 0.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    name: "PLATE",
    render(ctx, w, h, t, ink, accent) {
      // Topographic litho relief contours
      const lines = 28;
      const steps = 90;
      const padX = w * 0.12;
      const padY = h * 0.16;
      const spanX = w - padX * 2;
      const spanY = h - padY * 2;

      for (let row = 0; row < lines; row += 1) {
        const fracY = row / (lines - 1);
        const baseY = padY + fracY * spanY;
        const isAccent = row === 9 || row === 19;

        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const fracX = s / steps;
          const x = padX + fracX * spanX;
          const dx = fracX - 0.5;
          const dy = fracY - 0.5;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const env = Math.exp(-dist * dist * 8.5);
          const elev =
            (Math.sin(dist * 18 - t * 1.1) * 18 +
              Math.cos((fracX - fracY) * 10 + t * 0.6) * 8) *
            env;
          const y = baseY - elev;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isAccent ? accent : ink;
        ctx.globalAlpha = isAccent ? 0.85 : 0.22 + (1 - Math.abs(fracY - 0.5) * 2) * 0.35;
        ctx.lineWidth = isAccent ? 1.2 : 0.85;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    name: "LATTICE",
    render(ctx, w, h, t, ink, accent) {
      // Architectural registration grid with rotating nodal vectors
      const cols = 14;
      const rows = 10;
      const padX = w * 0.12;
      const padY = h * 0.14;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = padX + c * stepX;
          const y = padY + r * stepY;
          const nx = c / (cols - 1) - 0.5;
          const ny = r / (rows - 1) - 0.5;
          const dist = Math.sqrt(nx * nx + ny * ny);
          const angle =
            Math.atan2(ny, nx) + Math.sin(dist * 7 - t * 0.9) * 1.4;
          const len = (0.28 + 0.42 * (1 - Math.min(1, dist * 1.4))) * Math.min(stepX, stepY);
          const isAccent = Math.abs(Math.sin(dist * 7 - t * 0.9)) > 0.92;

          ctx.strokeStyle = isAccent ? accent : ink;
          ctx.globalAlpha = isAccent ? 0.9 : 0.38;
          ctx.lineWidth = isAccent ? 1.35 : 0.9;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
          ctx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
          ctx.stroke();

          if (isAccent) {
            ctx.fillStyle = accent;
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      }
      ctx.globalAlpha = 1;
    },
  },
];

export function MarketplaceHeroArt({ className }: { className?: string }) {
  const [presetIndex, setPresetIndex] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const presetRef = useRef(presetIndex);

  useEffect(() => {
    presetRef.current = presetIndex;
  }, [presetIndex]);

  useEffect(() => {
    const container = buttonRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let ink = "#101014";
    let accent = "#e04f33";
    let width = 0;
    let height = 0;
    let visible = true;
    let rafId = 0;
    const startedAt = performance.now();

    const syncThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      ink = styles.getPropertyValue("--ink").trim() || ink;
      accent = styles.getPropertyValue("--accent").trim() || accent;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const elapsed = reducedMotion ? 1.8 : (now - startedAt) / 1000;
      ctx.clearRect(0, 0, width, height);
      PRESETS[presetRef.current].render(ctx, width, height, elapsed, ink, accent);
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!visible || document.visibilityState !== "visible") return;
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const startOrStop = () => {
      if (visible && document.visibilityState === "visible") {
        if (!rafId) {
          drawFrame(performance.now());
          if (!reducedMotion) {
            rafId = window.requestAnimationFrame(loop);
          }
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    syncThemeColors();
    resize();
    startOrStop();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawFrame(performance.now());
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      startOrStop();
    });
    intersectionObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      syncThemeColors();
      drawFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    document.addEventListener("visibilitychange", startOrStop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", startOrStop);
    };
  }, [presetIndex]);

  const current = PRESETS[presetIndex];

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => setPresetIndex((prev) => (prev + 1) % PRESETS.length)}
      aria-label={`Cycle generative artwork. Current: ${current.name}`}
      className={twMerge(
        "group relative flex min-h-[260px] w-full cursor-pointer overflow-hidden bg-bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px]",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-full w-full"
      />
      <span
        aria-live="polite"
        className="hud-label pointer-events-none absolute right-4 bottom-3 text-[10px] text-faint transition-colors group-hover:text-ink"
      >
        {current.name} 0{presetIndex + 1}/0{PRESETS.length}
      </span>
    </button>
  );
}
