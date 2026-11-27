"use client";

import { useEffect, useRef } from "react";

interface OrbitCard {
  id: string;
  label: string;
  tag: string;
  src: string;
  angleDeg: number;
  radiusFrac: number;
  width: number;
}

const ORBIT_CARDS: OrbitCard[] = [
  {
    id: "uet-thesis",
    label: "UET Thesis",
    tag: "01 · THESIS",
    src: "/images/templates/uet-thesis.png",
    angleDeg: -148,
    radiusFrac: 0.78,
    width: 170,
  },
  {
    id: "uni-assignment",
    label: "Uni Assignment",
    tag: "02 · LAB",
    src: "/images/templates/uni-assignment.png",
    angleDeg: -34,
    radiusFrac: 0.76,
    width: 168,
  },
  {
    id: "modern-notes",
    label: "Modern Notes",
    tag: "03 · NOTES",
    src: "/images/templates/modern-notes.png",
    angleDeg: 32,
    radiusFrac: 0.78,
    width: 172,
  },
  {
    id: "kids-physics",
    label: "Kids Physics",
    tag: "04 · BOOK",
    src: "/images/templates/kids-physics-book.png",
    angleDeg: 146,
    radiusFrac: 0.79,
    width: 168,
  },
  {
    id: "uet-thesis-b",
    label: "Book Layout",
    tag: "XMP · VERIFIED",
    src: "/images/templates/uet-thesis.png",
    angleDeg: -108,
    radiusFrac: 0.92,
    width: 138,
  },
  {
    id: "modern-notes-b",
    label: "Study Guide",
    tag: "TIER-3 · SCHEMA",
    src: "/images/templates/modern-notes.png",
    angleDeg: 108,
    radiusFrac: 0.92,
    width: 138,
  },
];

const ARMS = [0, 60, 120, 180, 240, 300];
const TICK_DISTANCES = [0.46, 0.56, 0.66, 0.76, 0.86, 0.96];

/**
 * Architectural drafting blueprint & orbiting document specimens behind the Hero,
 * echoing getartcraft.com's polar construction circle, ticked guide arms, and floating cards.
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
    let angle = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      mouseX = (e.clientX / vw - 0.5) * 2;
      mouseY = (e.clientY / vh - 0.5) * 2;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1) || 0.016;
      last = now;

      if (!reduced) {
        angle += dt * 1.4; // slow architectural rotation (~1.4 deg/sec)
      }
      smoothX += (mouseX - smoothX) * Math.min(1, dt * 4);
      smoothY += (mouseY - smoothY) * Math.min(1, dt * 4);

      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const rx = Math.min(w * 0.44, 590);
        const ry = Math.min(h * 0.43, 390);
        const scrollDrift = (window.scrollY || 0) * 0.04;

        if (wheelRef.current) {
          wheelRef.current.style.transform = `translate3d(${(-smoothX * 10).toFixed(1)}px, ${(-smoothY * 8).toFixed(1)}px, 0) rotate(${(angle * 0.45 + scrollDrift).toFixed(2)}deg)`;
        }

        for (let i = 0; i < ORBIT_CARDS.length; i += 1) {
          const el = cardsRef.current[i];
          if (!el) continue;
          const card = ORBIT_CARDS[i];
          const rad =
            ((card.angleDeg + angle * (i % 2 === 0 ? 0.55 : -0.35) + scrollDrift) *
              Math.PI) /
            180;
          const wobbleX = Math.sin(now * 0.0005 + i * 1.7) * 6;
          const wobbleY = Math.cos(now * 0.00045 + i * 2.1) * 6;
          const x = Math.cos(rad) * rx * card.radiusFrac + wobbleX - smoothX * 16;
          const y = Math.sin(rad) * ry * card.radiusFrac + wobbleY - smoothY * 12;
          el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)`;
        }
      }

      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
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

      {/* Orbiting real rendered Litho template specimens (hidden on narrow mobile to keep hero clean) */}
      <div className="hidden md:block">
        {ORBIT_CARDS.map((card, index) => (
          <div
            key={card.id}
            ref={(el) => {
              cardsRef.current[index] = el;
            }}
            className="absolute left-1/2 top-1/2 border border-line bg-bg-raised p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.14)] opacity-75"
            style={{ width: card.width }}
          >
            <div className="mb-1 flex items-center justify-between px-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-faint">
              <span>{card.tag}</span>
              <span>PDF</span>
            </div>
            <div className="aspect-[3/4] overflow-hidden border border-line bg-bg-sunken">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.src}
                alt=""
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
