"use client";

import { type ComponentType, useEffect, useRef } from "react";
import {
  AccordionWaveIcon,
  ArchSweepIcon,
  ChamferBeltIcon,
  ColonnadeScrollIcon,
  CrescentStreamIcon,
  EqualizerBarsIcon,
  type FeatureIconProps,
  HourglassLensIcon,
  LatexIrisIcon,
  MarchingBarsIcon,
  McpConveyorIcon,
  PinwheelIcon,
  ReusableAsteriskIcon,
  SchemaArrowsIcon,
  StarburstIcon,
  ThreeTierFlowIcon,
  XmpInfinityIcon,
} from "./feature-icons";

interface OrbitCard {
  id: string;
  label: string;
  tag: string;
  badge: string;
  Icon: ComponentType<FeatureIconProps>;
  iconClass: string;
  angleDeg: number;
  radiusFrac: number;
  width: number;
  outer?: boolean;
}

const ORBIT_CARDS: OrbitCard[] = [
  // Inner ring (8 core Litho features framing the central lockup)
  {
    id: "three-tier",
    label: "3-Tier Markdown",
    tag: "01 · SYNTAX",
    badge: "MD",
    Icon: ThreeTierFlowIcon,
    iconClass: "h-auto max-h-[54px] w-full",
    angleDeg: -156,
    radiusFrac: 0.8,
    width: 158,
  },
  {
    id: "live-editor",
    label: "Split Live Preview",
    tag: "02 · EDITOR",
    badge: "LIVE",
    Icon: AccordionWaveIcon,
    iconClass: "h-auto max-h-[48px] w-full",
    angleDeg: -122,
    radiusFrac: 0.86,
    width: 158,
  },
  {
    id: "templates",
    label: "Reusable Templates",
    tag: "03 · REGISTRY",
    badge: "JSON",
    Icon: ReusableAsteriskIcon,
    iconClass: "h-[64px] w-[64px]",
    angleDeg: -58,
    radiusFrac: 0.86,
    width: 158,
  },
  {
    id: "latex-compiler",
    label: "LaTeX Compiler",
    tag: "04 · ENGINE",
    badge: "TEX",
    Icon: LatexIrisIcon,
    iconClass: "h-[64px] w-[64px]",
    angleDeg: -24,
    radiusFrac: 0.8,
    width: 158,
  },
  {
    id: "mcp-cli",
    label: "MCP & CLI",
    tag: "05 · AGENTS",
    badge: "MCP",
    Icon: McpConveyorIcon,
    iconClass: "h-auto max-h-[52px] w-full",
    angleDeg: 24,
    radiusFrac: 0.8,
    width: 158,
  },
  {
    id: "ai-markdown",
    label: "AI-Ready Syntax",
    tag: "06 · LLM",
    badge: "AI",
    Icon: PinwheelIcon,
    iconClass: "h-[64px] w-[64px]",
    angleDeg: 58,
    radiusFrac: 0.86,
    width: 158,
  },
  {
    id: "schema-validator",
    label: "Schema Validator",
    tag: "07 · SCHEMA",
    badge: "AST",
    Icon: SchemaArrowsIcon,
    iconClass: "h-[62px] w-[62px]",
    angleDeg: 122,
    radiusFrac: 0.86,
    width: 158,
  },
  {
    id: "xmp-recovery",
    label: "XMP Round-Trip",
    tag: "08 · XMP",
    badge: "ISO",
    Icon: XmpInfinityIcon,
    iconClass: "h-auto max-h-[60px] w-[108px]",
    angleDeg: 156,
    radiusFrac: 0.8,
    width: 158,
  },

  // Outer perimeter ring (8 extended features filling wide viewports & rolling into view on scroll)
  {
    id: "deterministic-pdf",
    label: "Deterministic PDF",
    tag: "09 · BUILD",
    badge: "SHA",
    Icon: HourglassLensIcon,
    iconClass: "h-[56px] w-[56px]",
    angleDeg: -180,
    radiusFrac: 1.1,
    width: 146,
    outer: true,
  },
  {
    id: "bibtex-citations",
    label: "BibTeX Citations",
    tag: "10 · CITE",
    badge: "BIB",
    Icon: MarchingBarsIcon,
    iconClass: "h-auto max-h-[42px] w-full",
    angleDeg: -140,
    radiusFrac: 1.18,
    width: 146,
    outer: true,
  },
  {
    id: "typed-frontmatter",
    label: "Typed Frontmatter",
    tag: "11 · FRONT",
    badge: "YAML",
    Icon: CrescentStreamIcon,
    iconClass: "h-auto max-h-[44px] w-full",
    angleDeg: -90,
    radiusFrac: 1.08,
    width: 146,
    outer: true,
  },
  {
    id: "sandboxed-builds",
    label: "Sandboxed Builds",
    tag: "12 · AUDIT",
    badge: "SEC",
    Icon: ArchSweepIcon,
    iconClass: "h-auto max-h-[54px] w-[104px]",
    angleDeg: -40,
    radiusFrac: 1.18,
    width: 146,
    outer: true,
  },
  {
    id: "math-code",
    label: "Equations & Code",
    tag: "13 · MATH",
    badge: "EQN",
    Icon: EqualizerBarsIcon,
    iconClass: "h-[54px] w-auto",
    angleDeg: 0,
    radiusFrac: 1.1,
    width: 146,
    outer: true,
  },
  {
    id: "registry-checks",
    label: "Registry CI Checks",
    tag: "14 · CI/CD",
    badge: "GH",
    Icon: ChamferBeltIcon,
    iconClass: "h-auto max-h-[48px] w-full",
    angleDeg: 40,
    radiusFrac: 1.18,
    width: 146,
    outer: true,
  },
  {
    id: "zero-lockin",
    label: "Zero Lock-In",
    tag: "15 · OPEN",
    badge: "MIT",
    Icon: ColonnadeScrollIcon,
    iconClass: "h-auto max-h-[42px] w-full",
    angleDeg: 90,
    radiusFrac: 1.08,
    width: 146,
    outer: true,
  },
  {
    id: "source-recovery",
    label: "Source Recovery",
    tag: "16 · SYNC",
    badge: "REV",
    Icon: StarburstIcon,
    iconClass: "h-[58px] w-[58px]",
    angleDeg: 140,
    radiusFrac: 1.18,
    width: 146,
    outer: true,
  },
];

const ARMS = [0, 60, 120, 180, 240, 300];
const TICK_DISTANCES = [0.46, 0.56, 0.66, 0.76, 0.86, 0.96];

/**
 * Architectural drafting blueprint & orbiting document specimens behind the Hero,
 * echoing getartcraft.com's polar construction circle, ticked guide arms, and floating cards.
 * Stationary when idle; responds smoothly only to scroll and pointer movement.
 */
export function HeroCanvas() {
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<SVGSVGElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId = 0;
    let last = 0;
    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let targetScroll = window.scrollY || 0;
    let smoothScroll = targetScroll;

    const renderFrame = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const rx = Math.min(Math.max(w * 0.46, 540), 680);
      const ry = Math.min(Math.max(h * 0.44, 330), 420);

      const px = reduced ? 0 : smoothX;
      const py = reduced ? 0 : smoothY;
      const scrollDrift = reduced ? 0 : smoothScroll * 0.04;

      if (wheelRef.current) {
        wheelRef.current.style.transform = `translate3d(${(-px * 10).toFixed(1)}px, ${(-py * 8).toFixed(1)}px, 0) rotate(${scrollDrift.toFixed(2)}deg)`;
      }

      for (let i = 0; i < ORBIT_CARDS.length; i += 1) {
        const el = cardsRef.current[i];
        if (!el) continue;
        const card = ORBIT_CARDS[i];
        const rad = ((card.angleDeg + scrollDrift) * Math.PI) / 180;
        const x = Math.cos(rad) * rx * card.radiusFrac - px * 16;
        const y = Math.sin(rad) * ry * card.radiusFrac - py * 12;
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)`;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
      last = now;

      const pointerEase = 1 - Math.exp(-dt * 8);
      const scrollEase = 1 - Math.exp(-dt * 12);

      smoothX += (targetX - smoothX) * pointerEase;
      smoothY += (targetY - smoothY) * pointerEase;
      smoothScroll += (targetScroll - smoothScroll) * scrollEase;

      const settled =
        Math.abs(targetX - smoothX) < 0.0005 &&
        Math.abs(targetY - smoothY) < 0.0005 &&
        Math.abs(targetScroll - smoothScroll) < 0.05;

      if (settled) {
        smoothX = targetX;
        smoothY = targetY;
        smoothScroll = targetScroll;
      }

      renderFrame();

      if (!settled && !reduced) {
        rafId = requestAnimationFrame(tick);
      } else {
        last = 0;
      }
    };

    const wake = () => {
      if (reduced) {
        renderFrame();
        return;
      }
      if (!rafId) {
        last = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      targetX = (e.clientX / vw - 0.5) * 2;
      targetY = (e.clientY / vh - 0.5) * 2;
      wake();
    };

    const onScroll = () => {
      targetScroll = window.scrollY || 0;
      wake();
    };

    const onResize = () => {
      renderFrame();
    };

    renderFrame();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const ro = stageRef.current ? new ResizeObserver(onResize) : null;
    if (ro && stageRef.current) {
      ro.observe(stageRef.current);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle blueprint construction circle & radial ticked guide arms */}
      <svg
        ref={wheelRef}
        viewBox="-600 -600 1200 1200"
        className="absolute left-1/2 top-1/2 h-[1100px] w-[1100px] -translate-x-1/2 -translate-y-1/2 text-line opacity-75"
        fill="none"
      >
        <circle
          cx="0"
          cy="0"
          r="320"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="0"
          cy="0"
          r="490"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.55"
        />
        {ARMS.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = Math.cos(rad) * 140;
          const y1 = Math.sin(rad) * 140;
          const x2 = Math.cos(rad) * 560;
          const y2 = Math.sin(rad) * 560;
          const perpX = -Math.sin(rad) * 5;
          const perpY = Math.cos(rad) * 5;

          return (
            <g key={deg}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.55"
              />
              {TICK_DISTANCES.map((d) => {
                const tx = Math.cos(rad) * 560 * d;
                const ty = Math.sin(rad) * 560 * d;
                return (
                  <line
                    key={d}
                    x1={tx - perpX}
                    y1={ty - perpY}
                    x2={tx + perpX}
                    y2={ty + perpY}
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Orbiting Litho feature cards with animated geometric SVGs (hidden on narrow mobile) */}
      <div className="hidden md:block">
        {ORBIT_CARDS.map((card, index) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className={`absolute left-1/2 top-1/2 flex aspect-square flex-col justify-between overflow-hidden border border-line bg-bg-raised/95 p-3 shadow-[0_14px_38px_rgba(0,0,0,0.12)] ${
                card.outer ? "opacity-65" : "opacity-85"
              }`}
              style={{ width: card.width }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-faint">
                  <span className="text-accent-ink">{card.tag}</span>
                  <span>{card.badge}</span>
                </div>
                <p className="font-display text-[13px] font-medium leading-tight tracking-[-0.02em] text-ink-strong">
                  {card.label}
                </p>
              </div>
              <div className="mt-auto flex items-center justify-center pt-2 text-ink">
                <Icon className={`block shrink-0 ${card.iconClass}`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
