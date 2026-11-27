"use client";

import { usePathname } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  clamp01,
  DISPLAY_STRETCH,
  DISPLAY_WEIGHT,
  easeInOutCubic,
  easeOutExpo,
  heroWordmark,
  isScrollExcludedRoute,
  lenisRef,
  NAV_H,
  railOccupancy,
  rulerMap,
  rulerZoom,
  WORDMARK_STRETCH,
  WORDMARK_WEIGHT,
  type WordMetrics,
} from "./ruler-state";

// Exact defaults from getartcraft.com's rulerLayout / rulerMotion / rulerLook tunables
const LAYOUT = {
  edgePad: 12,
  railW: 60,
  minorPct: 1,
  labelPct: 5,
  thresholdPct: 12,
  headingPx: 34,
  ridingPx: 20,
  queuePx: 16,
  topPad: 28,
  currentGap: 26,
  queueSlot: 20,
  queuePad: 36,
  textPad: 0,
} as const;

const MOTION = {
  flipZone: 200,
  detachZone: 240,
  stagger: 0.16,
  arc: 28,
  jumpDur: 1.25,
  snapDelay: 400,
  snapDur: 0.7,
  velRadius: 180,
  velMax: 0.6,
  zoomInDelay: 150,
  zoomOutDelay: 150,
  zoomLerp: 10,
  dragLerp: 0.18,
  heroLead: 100,
  heroZone: 320,
} as const;

const LOOK = {
  minorAlpha: 0.4,
  majorAlpha: 0.8,
  labelAlpha: 0.5,
  minorLen: 10,
  majorLen: 20,
  ghostAlpha: 1,
  ghostThick: 3,
  queueAlpha: 0.35,
  yieldPad: 24,
  needleFadePct: 3,
  bracketAlpha: 0.1,
  mapAlpha: 0.85,
  poolAlpha: 1,
  frostSolid: 40,
  frostGamma: 2.2,
  poolPad: 64,
} as const;

type RulerMode = "full" | "static" | null;

interface RulerSection {
  id: string;
  label: string;
  index: number;
  anchor: number;
  bottom: number;
  isHero: boolean;
}

interface Geom {
  docH: number;
  vh: number;
  vw: number;
}

function buildFrostMask(solid: number, gamma: number) {
  const stops = [`black ${solid.toFixed(0)}%`];
  for (let i = 1; i < 8; i += 1) {
    const frac = i / 8;
    const alpha = Math.pow(1 - frac, gamma);
    const pct = solid + frac * (100 - solid);
    stops.push(`rgba(0,0,0,${alpha.toFixed(3)}) ${pct.toFixed(1)}%`);
  }
  stops.push("transparent 100%");
  return `linear-gradient(to left, ${stops.join(", ")})`;
}

const FROST_MASK = buildFrostMask(LOOK.frostSolid, LOOK.frostGamma);

function measureLabels(labels: string[]): Record<string, WordMetrics> {
  const probe = document.createElement("div");
  probe.className = "font-display";
  probe.style.cssText =
    "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px;line-height:1;";
  document.body.appendChild(probe);

  const out: Record<string, WordMetrics> = {};
  for (const label of labels) {
    probe.textContent = "";
    const adv = label.split("").map((ch) => {
      const span = document.createElement("span");
      span.textContent = ch;
      probe.appendChild(span);
      return span.getBoundingClientRect().width / 100;
    });
    const cum: number[] = [];
    let sum = 0;
    for (const a of adv) {
      cum.push(sum);
      sum += a;
    }
    out[label] = { adv, cum, total: sum };
  }

  probe.remove();
  return out;
}

interface HeadingNodeRefs {
  letters: (HTMLSpanElement | null)[];
  hit: HTMLAnchorElement | null;
}

/**
 * Exact port of getartcraft.com's per-letter Bezier heading animator (`function p` in module 54227):
 * - Queues upcoming sections horizontally at bottom-right
 * - Peels letters one-by-one along a curved Bezier arc onto the right-edge ruler rail (-90deg)
 * - Flips letters one-by-one into the full-size 34px active heading at top-right (0deg)
 * - Shrinks previous headings into the compact top-right pile
 * - Morphs the Hero wordmark (`LITHO`) directly out of `#hero` into the top pile
 * - Auto-snaps half-completed flips when scrolling comes to rest
 * - Syncs all headings smoothly into the zoomed minimap when hovering the ruler rail
 */
function RulerHeadings({
  mode,
  sections,
  geom,
}: {
  mode: Exclude<RulerMode, null>;
  sections: RulerSection[];
  geom: Geom;
}) {
  const [metricsMap, setMetricsMap] = useState<Record<
    string,
    WordMetrics
  > | null>(null);

  const sectionRefs = useRef<HeadingNodeRefs[]>([]);
  const topPoolRef = useRef<HTMLDivElement>(null);
  const bottomPoolRef = useRef<HTMLDivElement>(null);
  const hoveredIdxRef = useRef(-1);
  const hoverBlendRef = useRef<Float32Array>(new Float32Array(0));
  const clickFlashUntilRef = useRef<Float32Array>(new Float32Array(0));
  const physRef = useRef({
    lastY: 0,
    vel: 0,
    snapSince: null as number | null,
    snapping: false,
    armed: true,
    jumping: false,
  });

  // Reset Hero wordmark styles on cleanup/mode change
  useEffect(() => {
    return () => {
      for (const el of heroWordmark.els) {
        el.style.transform = "";
        el.style.fontWeight = "";
        el.style.fontStretch = "";
        el.style.color = "";
        el.style.opacity = "1";
      }
    };
  }, [mode]);

  const labelsKey = sections.map((s) => s.label).join("|");

  // Measure glyph advances once fonts are ready
  useEffect(() => {
    if (mode !== "full" || !sections.length) return;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      setMetricsMap(measureLabels(sections.map((s) => s.label)));
    };
    const ready = document.fonts?.ready;
    if (ready) {
      ready.then(run).catch(run);
    } else {
      run();
    }
    return () => {
      cancelled = true;
    };
  }, [mode, labelsKey, sections]);

  // Keep per-section float arrays sized to sections.length
  useEffect(() => {
    hoverBlendRef.current = new Float32Array(sections.length);
    clickFlashUntilRef.current = new Float32Array(sections.length);
  }, [sections.length]);

  // Main 60fps per-letter Bezier physics loop
  useEffect(() => {
    if (mode !== "full" || !metricsMap || !sections.length || !geom.docH) {
      return;
    }

    const armSnap = () => {
      physRef.current.armed = true;
    };
    window.addEventListener("wheel", armSnap, { passive: true });
    window.addEventListener("touchmove", armSnap, { passive: true });
    window.addEventListener("keydown", armSnap);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1) || 0.016;
      lastTime = now;

      const phys = physRef.current;
      const { docH, vh, vw } = geom;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, docH - vh);
      const progress = clamp01(scrollY / maxScroll);
      const map = rulerMap(vh, LAYOUT.edgePad);
      const drift = map.drift(progress);

      const instVel = (scrollY - phys.lastY) / dt;
      phys.lastY = scrollY;
      phys.vel += (instVel - phys.vel) * (1 - Math.exp(-6 * dt));

      const thresholdY = (LAYOUT.thresholdPct / 100) * vh;
      const topBase = NAV_H + LAYOUT.topPad;
      const queueBase = vh - LAYOUT.queuePad;
      const D = LAYOUT.headingPx;
      const rideScale = LAYOUT.ridingPx / D;
      const queueScale = LAYOUT.queuePx / D;
      const arcDir = -1; // right rail bows inward (left)
      const railCenterX = vw - LAYOUT.railW / 2;
      const zoomEase = easeInOutCubic(rulerZoom.p);

      // Compute flipP and initial positions for every section
      const states = sections.map((sec, idx) => {
        const m =
          sec.isHero && heroWordmark.ready
            ? heroWordmark.metrics
            : metricsMap[sec.label];
        const rideLen = (m?.total ?? 0) * D * rideScale;
        const v = sec.anchor - scrollY + drift;
        let flipP = 0;
        let detachP = 0;
        let scrollFlip: { start: number; end: number } | null = null;

        if (idx !== 0 || sec.isHero) {
          if (sec.isHero) {
            detachP = 1;
            const heroTop = heroWordmark.ready
              ? Math.min(...heroWordmark.baseDocY) - 0.5 * heroWordmark.fontPx
              : 0;
            const start = Math.max(0, heroTop - NAV_H - MOTION.heroLead);
            const zone = Math.max(1, MOTION.heroZone);
            flipP = clamp01((scrollY - start) / zone);
            scrollFlip = { start, end: start + zone };
          } else {
            flipP = clamp01(
              (thresholdY + MOTION.flipZone - v) / MOTION.flipZone,
            );
            if (sec.anchor - maxScroll > thresholdY) {
              const start = Math.min(sec.bottom - vh, maxScroll - 24);
              const span = Math.max(24, maxScroll - start);
              flipP = Math.max(flipP, clamp01((scrollY - start) / span));
              scrollFlip = { start, end: maxScroll };
            }
          }
        } else {
          flipP = 1;
          detachP = 1;
        }

        return { v, rideLen, flipP, scrollFlip, detachP, yq: queueBase };
      });

      // Compute bottom queue slots (bottom-to-top) and detachP
      let queuedCount = 0;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        if (sections[i].isHero || i === 0) continue;
        const st = states[i];
        st.yq = queueBase - LAYOUT.queueSlot * queuedCount;
        st.detachP = clamp01(
          (st.yq + MOTION.detachZone - (st.v + st.rideLen)) / MOTION.detachZone,
        );
        queuedCount += 1 - st.detachP;
      }

      railOccupancy.spans.length = 0;

      let flippedCount = 0;
      let flippingFrac = 0;
      for (const st of states) {
        if (st.flipP >= 1) flippedCount += 1;
        else if (st.flipP > 0) flippingFrac += st.flipP;
      }

      // Fade corner contrast pools in only when headings occupy top/bottom corners
      let maxFlip = 0;
      let maxQueued = 0;
      for (let i = 0; i < states.length; i += 1) {
        if (states[i].flipP > maxFlip) maxFlip = states[i].flipP;
        if (!sections[i].isHero) {
          const q = 1 - states[i].detachP;
          if (q > maxQueued) maxQueued = q;
        }
      }
      if (topPoolRef.current) {
        topPoolRef.current.style.opacity = String(LOOK.poolAlpha * maxFlip);
      }
      if (bottomPoolRef.current) {
        bottomPoolRef.current.style.opacity = String(
          LOOK.poolAlpha * maxQueued,
        );
      }

      // Horizontal pose (right-aligned against rail)
      const horizPose = (
        m: WordMetrics,
        ci: number,
        y: number,
        scale: number,
        alpha: number,
      ) => {
        const centerOffset = (m.cum[ci] + m.adv[ci] / 2) * D * scale;
        const fromRight =
          LAYOUT.railW + LAYOUT.textPad + (m.total * D * scale - centerOffset);
        return { x: vw - fromRight, y, rot: 0, scale, alpha };
      };

      // Vertical rail-riding pose (-90 deg along right rail)
      const railPose = (m: WordMetrics, ci: number, topY: number) => ({
        x: railCenterX,
        y: topY + (m.total - m.cum[ci] - m.adv[ci] / 2) * D * rideScale,
        rot: -90,
        scale: rideScale,
        alpha: LOOK.queueAlpha,
      });

      const hoverBlend = hoverBlendRef.current;
      const clickFlashUntil = clickFlashUntilRef.current;

      for (let idx = 0; idx < sections.length; idx += 1) {
        const sec = sections[idx];
        const isHeroGlyphs = sec.isHero && heroWordmark.ready;
        const m = isHeroGlyphs ? heroWordmark.metrics : metricsMap[sec.label];
        const refs = sectionRefs.current[idx];
        if (
          !m ||
          !refs ||
          (sec.isHero && !isHeroGlyphs) ||
          (sec.isHero && heroWordmark.forming)
        ) {
          continue;
        }

        const { v, rideLen, flipP, detachP, yq } = states[idx];
        const N = m.adv.length;

        const heroPose = (ci: number) => ({
          x: heroWordmark.baseX[ci],
          y: heroWordmark.baseDocY[ci] - scrollY,
          rot: 0,
          scale: heroWordmark.fontPx / D,
          alpha: 1,
        });

        let t = 1;
        let reverseStagger = false;
        let fromPose: (ci: number) => {
          x: number;
          y: number;
          rot: number;
          scale: number;
          alpha: number;
        };
        let toPose: (ci: number) => {
          x: number;
          y: number;
          rot: number;
          scale: number;
          alpha: number;
        };

        if (flipP > 0) {
          t = flipP;
          reverseStagger = true;
          fromPose = isHeroGlyphs ? heroPose : (ci) => railPose(m, ci, v);
          if (flipP >= 1) {
            const compactP = idx === flippedCount - 1 ? flippingFrac : 1;
            const targetY =
              topBase +
              idx * LAYOUT.queueSlot +
              LAYOUT.currentGap * (1 - compactP);
            const targetScale = 1 - (1 - queueScale) * compactP;
            const targetAlpha = 1 - (1 - LOOK.queueAlpha) * compactP;
            toPose = (ci) =>
              horizPose(m, ci, targetY, targetScale, targetAlpha);
          } else {
            const targetY =
              topBase + idx * LAYOUT.queueSlot + LAYOUT.currentGap;
            toPose = (ci) => horizPose(m, ci, targetY, 1, 1);
          }
        } else if (detachP < 1) {
          t = detachP;
          reverseStagger = true;
          const railTop = yq - rideLen;
          fromPose = (ci) =>
            horizPose(m, ci, yq, queueScale, LOOK.queueAlpha);
          toPose = (ci) => railPose(m, ci, railTop);
        } else {
          t = 1;
          fromPose = toPose = isHeroGlyphs
            ? heroPose
            : (ci) => railPose(m, ci, v);
        }

        const staggerSpan = 1 + (N - 1) * MOTION.stagger;
        const mapY = map.base + ((sec.isHero ? 0 : sec.anchor) / docH) * map.span;
        const letterEls = isHeroGlyphs ? heroWordmark.els : refs.letters;
        const heroScaleNorm = isHeroGlyphs ? D / heroWordmark.fontPx : 1;
        const localZoom = isHeroGlyphs
          ? zoomEase * Math.min(1, flipP)
          : zoomEase;

        const hovered = hoveredIdxRef.current === idx ? 1 : 0;
        hoverBlend[idx] += (hovered - hoverBlend[idx]) * (1 - Math.exp(-dt / 0.08));
        const hBlend = hoverBlend[idx];
        const flashP = clamp01((clickFlashUntil[idx] - now) / 350);

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let maxAlpha = 0;

        for (let ci = 0; ci < N; ci += 1) {
          const el = letterEls[ci];
          if (!el) continue;

          const order = reverseStagger ? N - 1 - ci : ci;
          const letterT = clamp01(t * staggerSpan - order * MOTION.stagger);
          const e = easeInOutCubic(letterT);

          const p0 = fromPose(ci);
          const p1 = toPose(ci);
          const ctrlX = (p0.x + p1.x) / 2 + arcDir * MOTION.arc;
          const ctrlY = (p0.y + p1.y) / 2;
          const inv = 1 - e;

          let x = inv * inv * p0.x + 2 * inv * e * ctrlX + e * e * p1.x;
          let y = inv * inv * p0.y + 2 * inv * e * ctrlY + e * e * p1.y;
          let rot = p0.rot + (p1.rot - p0.rot) * e;
          let scale = p0.scale + (p1.scale - p0.scale) * e;
          let alpha = p0.alpha + (p1.alpha - p0.alpha) * e;

          // Blend smoothly into zoomed minimap coordinates when hovering the rail
          if (localZoom > 0) {
            const mp = horizPose(m, ci, mapY, queueScale, LOOK.mapAlpha);
            x += (mp.x - x) * localZoom;
            y += (mp.y - y) * localZoom;
            rot *= 1 - localZoom;
            scale += (mp.scale - scale) * localZoom;
            alpha += (mp.alpha - alpha) * localZoom;
          }

          if (isHeroGlyphs) {
            const dx = x - heroWordmark.baseX[ci];
            const dy = y - (heroWordmark.baseDocY[ci] - scrollY);
            el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(scale * heroScaleNorm).toFixed(4)})`;
            const morphE = flipP > 0 ? e : 0;
            el.style.fontWeight = String(
              Math.round(
                WORDMARK_WEIGHT - (WORDMARK_WEIGHT - DISPLAY_WEIGHT) * morphE,
              ),
            );
            el.style.fontStretch = `${(
              WORDMARK_STRETCH -
              (WORDMARK_STRETCH - DISPLAY_STRETCH) * morphE
            ).toFixed(1)}%`;
          } else {
            el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          }

          el.style.opacity = "1";

          const mixedAlpha = alpha + (1 - alpha) * hBlend;
          const baseColor =
            mixedAlpha >= 0.995
              ? "var(--ink-strong)"
              : `color-mix(in srgb, var(--ink-strong) ${(100 * clamp01(mixedAlpha)).toFixed(1)}%, var(--bg))`;
          el.style.color =
            flashP > 0.01
              ? `color-mix(in srgb, var(--accent-ink) ${(70 * flashP).toFixed(0)}%, ${baseColor})`
              : baseColor;

          if (alpha > maxAlpha) maxAlpha = alpha;

          const halfW = (m.adv[ci] * D * scale) / 2 + 2;
          const halfH = (D * scale) / 2 + 2;
          const isVertical = Math.abs(rot) > 45;
          const rx = isVertical ? halfH : halfW;
          const ry = isVertical ? halfW : halfH;
          if (x - rx < minX) minX = x - rx;
          if (x + rx > maxX) maxX = x + rx;
          if (y - ry < minY) minY = y - ry;
          if (y + ry > maxY) maxY = y + ry;
        }

        // Report vertical rail occupancy so nearby tick percentage labels gently yield
        const railWeight = sec.isHero ? 0 : detachP * (1 - flipP);
        if (railWeight > 0.02) {
          railOccupancy.spans.push({ top: v, bottom: v + rideLen, k: railWeight });
        }

        // Update clickable hitbox around the animated heading
        if (refs.hit && Number.isFinite(minX)) {
          refs.hit.style.left = `${minX - 2}px`;
          refs.hit.style.top = `${minY - 2}px`;
          refs.hit.style.width = `${maxX - minX + 4}px`;
          refs.hit.style.height = `${maxY - minY + 4}px`;
          refs.hit.style.pointerEvents =
            maxAlpha > 0.05 && (!sec.isHero || flipP > 0.05) ? "auto" : "none";
        }
      }

      // Auto-snap half-completed flips after scrolling rests for MOTION.snapDelay ms
      const lenis = lenisRef.current;
      const midIdx = states.findIndex(
        (st) => st.flipP > 0.04 && st.flipP < 0.96,
      );
      if (rulerZoom.dragging) phys.armed = true;

      if (phys.snapping) {
        if (midIdx < 0) phys.snapping = false;
      } else if (
        midIdx >= 0 &&
        phys.armed &&
        !phys.jumping &&
        Math.abs(phys.vel) < 30 &&
        lenis &&
        !rulerZoom.dragging &&
        rulerZoom.p < 0.3
      ) {
        if (phys.snapSince === null) {
          phys.snapSince = now;
        } else if (now - phys.snapSince > MOTION.snapDelay) {
          const st = states[midIdx];
          const sec = sections[midIdx];
          let targetY: number;
          if (st.scrollFlip) {
            targetY =
              st.flipP >= 0.5 ? st.scrollFlip.end + 4 : st.scrollFlip.start - 4;
          } else {
            const targetV =
              st.flipP >= 0.5 ? thresholdY - 4 : thresholdY + MOTION.flipZone + 4;
            targetY = sec.anchor + drift - targetV;
          }

          const clamped = Math.max(0, Math.min(maxScroll, targetY));
          phys.snapping = true;
          phys.armed = false;
          phys.snapSince = null;
          lenis.scrollTo(clamped, {
            duration: MOTION.snapDur,
            easing: easeInOutCubic,
            onComplete: () => {
              phys.snapping = false;
            },
          });
        }
      } else {
        phys.snapSince = null;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", armSnap);
      window.removeEventListener("touchmove", armSnap);
      window.removeEventListener("keydown", armSnap);
    };
  }, [mode, metricsMap, sections, geom]);

  if (!sections.length) return null;

  // Reduced-motion static fallback (exact match to getartcraft.com)
  if (mode === "static") {
    return (
      <nav
        aria-label="Sections"
        className="fixed z-40"
        style={{
          bottom: LAYOUT.queuePad,
          right: LAYOUT.railW + LAYOUT.textPad,
          textAlign: "right",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute -inset-x-16 -inset-y-10"
          style={{
            opacity: LOOK.poolAlpha,
            backdropFilter: "blur(9px)",
            WebkitBackdropFilter: "blur(9px)",
            backgroundColor: "color-mix(in srgb, var(--bg) 82%, transparent)",
            maskImage:
              "radial-gradient(closest-side, black 55%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(closest-side, black 55%, transparent 100%)",
          }}
        />
        <ul className="relative flex flex-col gap-1.5">
          {sections.map((sec) => (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                className="font-display text-ink hover:text-ink-strong active:text-accent-ink"
                style={{ fontSize: LAYOUT.queuePx + 2 }}
              >
                {sec.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  if (!metricsMap) return null;

  const count = sections.length;
  let poolWidth = 260;
  for (const sec of sections) {
    const m = metricsMap[sec.label];
    if (m) poolWidth = Math.max(poolWidth, m.total * LAYOUT.headingPx);
  }
  poolWidth += LAYOUT.railW + LAYOUT.textPad + LOOK.poolPad;

  const topPoolH =
    NAV_H +
    LAYOUT.topPad +
    Math.max(0, count - 1) * LAYOUT.queueSlot +
    LAYOUT.currentGap +
    LAYOUT.headingPx +
    LOOK.poolPad;
  const bottomPoolH = LAYOUT.queuePad + count * LAYOUT.queueSlot + LOOK.poolPad;

  const cornerMask = (yPos: "0%" | "100%") =>
    `radial-gradient(100% 100% at 100% ${yPos}, black 38%, rgba(0,0,0,0.82) 56%, rgba(0,0,0,0.48) 72%, rgba(0,0,0,0.2) 86%, rgba(0,0,0,0.05) 94%, transparent 97%)`;

  return (
    <>
      {/* Feathered corner contrast pools behind top heading pile and bottom queue */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[39]"
      >
        <div
          ref={topPoolRef}
          className="absolute right-0 top-0"
          style={{
            width: poolWidth,
            height: topPoolH,
            opacity: 0,
            backdropFilter: "blur(9px)",
            WebkitBackdropFilter: "blur(9px)",
            backgroundColor: "color-mix(in srgb, var(--bg) 80%, transparent)",
            maskImage: cornerMask("0%"),
            WebkitMaskImage: cornerMask("0%"),
          }}
        />
        <div
          ref={bottomPoolRef}
          className="absolute bottom-0 right-0"
          style={{
            width: poolWidth,
            height: bottomPoolH,
            opacity: 0,
            backdropFilter: "blur(9px)",
            WebkitBackdropFilter: "blur(9px)",
            backgroundColor: "color-mix(in srgb, var(--bg) 80%, transparent)",
            maskImage: cornerMask("100%"),
            WebkitMaskImage: cornerMask("100%"),
          }}
        />
      </div>

      {/* Animated per-letter section headings + dynamic hitboxes */}
      <div className="pointer-events-none fixed inset-0 z-40">
        {sections.map((sec, idx) => {
          const getRefBucket = () => {
            if (!sectionRefs.current[idx]) {
              sectionRefs.current[idx] = { letters: [], hit: null };
            }
            return sectionRefs.current[idx];
          };

          return (
            <Fragment key={sec.id}>
              <a
                href={`#${sec.id}`}
                ref={(el) => {
                  getRefBucket().hit = el;
                }}
                aria-label={`Jump to ${sec.label}`}
                className="pointer-events-auto absolute cursor-pointer"
                onPointerEnter={() => {
                  hoveredIdxRef.current = idx;
                }}
                onPointerLeave={() => {
                  if (hoveredIdxRef.current === idx) {
                    hoveredIdxRef.current = -1;
                  }
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  clickFlashUntilRef.current[idx] = performance.now() + 350;
                  physRef.current.armed = false;
                  physRef.current.jumping = true;

                  const targetEl = document.getElementById(sec.id);
                  const destY = sec.isHero
                    ? 0
                    : targetEl
                      ? targetEl.getBoundingClientRect().top +
                        window.scrollY -
                        NAV_H
                      : sec.anchor - NAV_H;

                  const lenis = lenisRef.current;
                  if (lenis) {
                    lenis.scrollTo(destY, {
                      duration: MOTION.jumpDur,
                      easing: easeOutExpo,
                      onComplete: () => {
                        physRef.current.jumping = false;
                      },
                    });
                  } else {
                    window.scrollTo({ top: destY });
                    physRef.current.jumping = false;
                  }
                }}
              />
              {!sec.isHero &&
                sec.label.split("").map((char, ci) => (
                  <span
                    key={`${sec.id}-${ci}`}
                    ref={(el) => {
                      getRefBucket().letters[ci] = el;
                    }}
                    aria-hidden="true"
                    className="font-display absolute left-0 top-0 whitespace-pre text-ink-strong"
                    style={{
                      fontSize: LAYOUT.headingPx,
                      lineHeight: 1,
                      opacity: 0,
                      willChange: "transform, opacity",
                      textShadow: "0 0 4px var(--bg), 0 0 10px var(--bg)",
                    }}
                  >
                    {char}
                  </span>
                ))}
            </Fragment>
          );
        })}
      </div>
    </>
  );
}

/**
 * Custom right-edge drafting ruler scrollbar + per-letter heading animator
 * (exact port of getartcraft.com module 54227).
 */
export function RulerScrollbar() {
  const pathname = usePathname();
  const excluded = isScrollExcludedRoute(pathname);
  const [mode, setMode] = useState<RulerMode>(null);
  const [geom, setGeom] = useState<Geom>({ docH: 0, vh: 0, vw: 0 });
  const [sections, setSections] = useState<RulerSection[]>([]);

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);
  const ghostWrapRef = useRef<HTMLDivElement>(null);
  const ghostLineRef = useRef<HTMLDivElement>(null);
  const tickRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tickBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tickLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const digitColRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null]);

  const stateRef = useRef({
    lastY: 0,
    vel: 0,
    prevPct: -1,
    prevDigits: [-1, -1, -1],
    readoutAbove: false,
    zoomIntent: false,
    zoomTimer: 0,
    zoomWrote: false,
    ghostActive: false,
    ghostY: 0,
    dragStartY: 0,
    dragMoved: 0,
    geom: { docH: 0, vh: 0, vw: 0 },
  });

  useEffect(() => {
    stateRef.current.geom = geom;
  }, [geom]);

  // Enable on desktop fine-pointer viewports; fall back to static if reduced motion
  useEffect(() => {
    const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(
      navigator.userAgent,
    );
    const fineMq = window.matchMedia(
      "(pointer: fine) and (hover: hover) and (min-width: 1024px)",
    );
    const motionMq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => {
      setMode(!isMobileUA && fineMq.matches ? (motionMq.matches ? "full" : "static") : null);
    };
    sync();
    fineMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    return () => {
      fineMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
    };
  }, []);

  // Reset shared zoom state on unmount
  useEffect(() => {
    const s = stateRef.current;
    return () => {
      window.clearTimeout(s.zoomTimer);
      rulerZoom.target = 0;
      rulerZoom.p = 0;
      rulerZoom.dragging = false;
    };
  }, []);

  // Toggle html[data-ruler] to hide native scrollbar when active
  useEffect(() => {
    const root = document.documentElement;
    if (!mode || excluded) {
      delete root.dataset.ruler;
      return;
    }
    root.dataset.ruler = mode === "full" ? "on" : "static";
    return () => {
      delete root.dataset.ruler;
    };
  }, [mode, excluded]);

  // Measure document height, viewport size, and section anchors
  useEffect(() => {
    if (!mode) return;

    const measure = () => {
      const next: Geom = {
        docH: document.documentElement.scrollHeight,
        vh: window.innerHeight,
        vw: window.innerWidth,
      };
      setGeom((prev) =>
        prev.docH === next.docH && prev.vh === next.vh && prev.vw === next.vw
          ? prev
          : next,
      );

      const found: RulerSection[] = [];
      const nodes = document.querySelectorAll<HTMLElement>(
        "section[id][data-ruler-label]",
      );
      nodes.forEach((node) => {
        const label = node.dataset.rulerLabel?.trim();
        if (!label) return;
        const rect = node.getBoundingClientRect();
        found.push({
          id: node.id,
          label,
          index: found.length,
          anchor: Math.max(0, rect.top + window.scrollY),
          bottom: rect.bottom + window.scrollY,
          isHero: node.id === "hero",
        });
      });
      setSections(found);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [mode, pathname]);

  const ticks = useMemo(() => {
    if (!mode || geom.docH <= geom.vh + 40) return [];
    const list: Array<{
      pct: number;
      docY: number;
      major: boolean;
      alpha: number;
    }> = [];
    for (let p = 0; p <= 100 + 1e-6; p += LAYOUT.minorPct) {
      const pct = Math.round(p * 100) / 100;
      const major = Math.abs(pct % LAYOUT.labelPct) < 1e-6;
      list.push({
        pct,
        docY: (pct / 100) * geom.docH,
        major,
        alpha: major ? LOOK.majorAlpha : LOOK.minorAlpha,
      });
    }
    return list;
  }, [mode, geom.docH, geom.vh]);

  // 60fps rail, odometer, zoom minimap, velocity stretch, and occupancy yield loop
  useEffect(() => {
    if (!mode || !ticks.length) return;
    const isFull = mode === "full";

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1) || 0.016;
      lastTime = now;

      const s = stateRef.current;
      const { docH, vh } = s.geom;
      if (docH > vh) {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(1, docH - vh);
        const progress = clamp01(scrollY / maxScroll);
        const instVel = (scrollY - s.lastY) / dt;
        s.lastY = scrollY;
        s.vel += (instVel - s.vel) * (1 - Math.exp(-6 * dt));

        const map = rulerMap(vh, LAYOUT.edgePad);
        const drift = map.drift(progress);

        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(0, ${(-scrollY + drift).toFixed(2)}px, 0)`;
        }

        const needleY = map.base + progress * map.span;
        if (needleRef.current) {
          needleRef.current.style.transform = `translate3d(0, ${needleY.toFixed(2)}px, 0)`;
          needleRef.current.style.opacity = String(
            clamp01(progress / Math.max(0.001, LOOK.needleFadePct / 100)),
          );
        }

        const flipAbove = needleY > vh - 26;
        if (readoutRef.current && flipAbove !== s.readoutAbove) {
          s.readoutAbove = flipAbove;
          readoutRef.current.style.top = flipAbove ? "-14px" : "4px";
        }

        const pctInt = Math.round(progress * 100);
        if (pctInt !== s.prevPct) {
          s.prevPct = pctInt;
          railRef.current?.setAttribute("aria-valuenow", String(pctInt));
          const padded = String(pctInt).padStart(3, "0");
          for (let d = 0; d < 3; d += 1) {
            const digit = padded.charCodeAt(d) - 48;
            if (digit !== s.prevDigits[d]) {
              s.prevDigits[d] = digit;
              const col = digitColRefs.current[d];
              if (col) col.style.transform = `translateY(${-digit}em)`;
            }
          }
        }

        // Hover minimap zoom interpolation
        if (isFull) {
          rulerZoom.target = s.zoomIntent || rulerZoom.dragging ? 1 : 0;
          rulerZoom.p +=
            (rulerZoom.target - rulerZoom.p) *
            (1 - Math.exp(-MOTION.zoomLerp * dt));
          if (rulerZoom.target === 0 && rulerZoom.p < 0.0005) rulerZoom.p = 0;
          if (rulerZoom.target === 1 && rulerZoom.p > 0.9995) rulerZoom.p = 1;
        }
        const zp = isFull ? rulerZoom.p : 0;

        if (bracketRef.current) {
          bracketRef.current.style.transform = `translate3d(0, ${(map.base + (scrollY / docH) * map.span).toFixed(2)}px, 0)`;
          bracketRef.current.style.height = `${((vh / docH) * map.span).toFixed(1)}px`;
          bracketRef.current.style.opacity = String(zp);
        }

        if (ghostWrapRef.current) {
          if (s.ghostActive) {
            ghostWrapRef.current.style.transform = `translate3d(0, ${s.ghostY.toFixed(2)}px, 0)`;
            ghostWrapRef.current.style.opacity = String(
              LOOK.ghostAlpha * (0.2 + 0.8 * zp),
            );
          } else {
            ghostWrapRef.current.style.opacity = "0";
          }
        }

        if (isFull && ticks.length) {
          const needleDoc = progress * docH;
          const velNorm = clamp01(Math.abs(s.vel) / 3000);
          const needZoomWrite = zp > 0 || s.zoomWrote;
          const spans = railOccupancy.spans;

          for (let i = 0; i < ticks.length; i += 1) {
            const tick = ticks[i];
            const viewY = tick.docY - scrollY + drift;
            const mappedY = map.base + (tick.pct / 100) * map.span;

            if (needZoomWrite) {
              const row = tickRowRefs.current[i];
              if (row) {
                row.style.transform =
                  zp > 0
                    ? `translate3d(0, ${(zp * (mappedY - viewY)).toFixed(2)}px, 0)`
                    : "";
              }
            }

            // Proximity yield: dim major tick numbers when a vertical riding heading overlaps
            const lbl = tickLabelRefs.current[i];
            if (lbl) {
              const curY = viewY + zp * (mappedY - viewY);
              let yieldFactor = 1;
              if (LOOK.yieldPad > 0 && zp < 1) {
                for (const span of spans) {
                  const d =
                    curY < span.top
                      ? span.top - curY
                      : curY > span.bottom
                        ? curY - span.bottom
                        : 0;
                  if (d < LOOK.yieldPad) {
                    const candidate = 1 - span.k * (1 - d / LOOK.yieldPad);
                    if (candidate < yieldFactor) yieldFactor = candidate;
                  }
                }
              }
              lbl.style.opacity = String(
                LOOK.labelAlpha * (1 - (1 - yieldFactor) * (1 - zp)),
              );
            }

            // Velocity-reactive tick stretching near the needle
            const bar = tickBarRefs.current[i];
            if (!bar) continue;
            const dist = Math.abs(tick.docY - needleDoc);
            if (dist < MOTION.velRadius && MOTION.velRadius > 0) {
              const near = 1 - dist / MOTION.velRadius;
              const boost = velNorm * near * near;
              bar.style.transform = `scaleX(${(1 + MOTION.velMax * boost).toFixed(3)})`;
              bar.style.opacity = String(
                Math.min(1, tick.alpha + 0.6 * boost),
              );
            } else {
              bar.style.transform = "scaleX(1)";
              bar.style.opacity = String(tick.alpha);
            }
          }
          s.zoomWrote = zp > 0;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [mode, ticks]);

  if (excluded || !mode || !geom.docH || ticks.length === 0) return null;

  const setZoomIntent = (next: boolean) => {
    const s = stateRef.current;
    window.clearTimeout(s.zoomTimer);
    s.zoomTimer = window.setTimeout(
      () => {
        s.zoomIntent = next;
      },
      next ? MOTION.zoomInDelay : MOTION.zoomOutDelay,
    );
  };

  const finishDrag = (clientX: number, clientY: number) => {
    if (!rulerZoom.dragging) return;
    rulerZoom.dragging = false;
    const rect = railRef.current?.getBoundingClientRect();
    const inside =
      rect &&
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
    if (!inside) {
      stateRef.current.ghostActive = false;
      setZoomIntent(false);
    }
  };

  const scrollToClientY = (clientY: number, modeKind: "jump" | "drag") => {
    const s = stateRef.current;
    const map = rulerMap(s.geom.vh, LAYOUT.edgePad);
    const frac = clamp01((clientY - map.base) / map.span);
    const target = frac * Math.max(1, s.geom.docH - s.geom.vh);
    const lenis = lenisRef.current;

    if (lenis) {
      if (modeKind === "drag") {
        lenis.scrollTo(target, { lerp: MOTION.dragLerp });
      } else {
        const dist = Math.abs(target - window.scrollY);
        const dur =
          MOTION.jumpDur * (0.4 + 0.6 * Math.min(1, dist / (2.5 * s.geom.vh)));
        lenis.scrollTo(target, { duration: dur, easing: easeOutExpo });
      }
    } else {
      window.scrollTo({ top: target });
    }
  };

  return (
    <>
      <div
        ref={railRef}
        role="scrollbar"
        aria-controls="main"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-label="Page position"
        className="fixed inset-y-0 right-0 z-40 cursor-crosshair select-none overflow-hidden"
        style={{ width: LAYOUT.railW }}
        onClick={(e) => {
          if (stateRef.current.dragMoved > 4) return;
          scrollToClientY(e.clientY, "jump");
        }}
        onPointerEnter={mode === "full" ? () => setZoomIntent(true) : undefined}
        onPointerLeave={
          mode === "full"
            ? () => {
                stateRef.current.ghostActive = false;
                if (!rulerZoom.dragging) setZoomIntent(false);
              }
            : undefined
        }
        onPointerMove={
          mode === "full"
            ? (e) => {
                const s = stateRef.current;
                const map = rulerMap(s.geom.vh, LAYOUT.edgePad);
                const clampedY = Math.max(
                  map.base,
                  Math.min(map.base + map.span, e.clientY),
                );
                s.ghostActive = true;
                s.ghostY = clampedY;
                if (rulerZoom.dragging) {
                  s.dragMoved = Math.max(
                    s.dragMoved,
                    Math.abs(e.clientY - s.dragStartY),
                  );
                  scrollToClientY(clampedY, "drag");
                }
              }
            : undefined
        }
        onPointerDown={
          mode === "full"
            ? (e) => {
                e.preventDefault();
                const s = stateRef.current;
                s.dragStartY = e.clientY;
                s.dragMoved = 0;
                rulerZoom.dragging = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            : undefined
        }
        onPointerUp={
          mode === "full" ? (e) => finishDrag(e.clientX, e.clientY) : undefined
        }
        onPointerCancel={
          mode === "full" ? (e) => finishDrag(e.clientX, e.clientY) : undefined
        }
      >
        {/* Feathered frosted glass backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backdropFilter: "blur(9px)",
            WebkitBackdropFilter: "blur(9px)",
            backgroundColor: "color-mix(in srgb, var(--bg) 55%, transparent)",
            maskImage: FROST_MASK,
            WebkitMaskImage: FROST_MASK,
          }}
        />

        {/* Document-space tick marks */}
        <div
          ref={trackRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-0"
          style={{ height: geom.docH }}
        >
          {ticks.map((tick, idx) => (
            <div
              key={tick.pct}
              ref={(el) => {
                tickRowRefs.current[idx] = el;
              }}
              className="absolute inset-x-0"
              style={{ top: tick.docY, height: 0 }}
            >
              <span
                ref={(el) => {
                  tickBarRefs.current[idx] = el;
                }}
                className="absolute right-0 top-0 block bg-ink"
                style={{
                  width: tick.major ? LOOK.majorLen : LOOK.minorLen,
                  height: 1,
                  opacity: tick.alpha,
                  transformOrigin: "right center",
                }}
              />
              {tick.major && (
                <span
                  ref={(el) => {
                    tickLabelRefs.current[idx] = el;
                  }}
                  className="absolute top-0 -translate-y-1/2 font-mono text-ink"
                  style={{
                    right: LOOK.majorLen + 4,
                    fontSize: 9,
                    letterSpacing: "0.08em",
                    opacity: LOOK.labelAlpha,
                  }}
                >
                  {tick.pct}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Zoomed viewport bracket */}
        {mode === "full" && (
          <div
            ref={bracketRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0"
            style={{ height: 0, opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-ink"
              style={{ opacity: LOOK.bracketAlpha }}
            />
            <span
              className="absolute inset-x-0 top-0 block bg-ink"
              style={{ height: 1, opacity: 0.5 }}
            />
            <span
              className="absolute inset-x-0 bottom-0 block bg-ink"
              style={{ height: 1, opacity: 0.5 }}
            />
          </div>
        )}

        {/* Glowing accent needle + 3-digit odometer percentage readout */}
        <div
          ref={needleRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-0"
          style={{ height: 0 }}
        >
          <span
            className="absolute inset-x-0 top-0 block bg-accent"
            style={{ height: 1, boxShadow: "0 0 6px var(--accent)" }}
          />
          <span
            ref={readoutRef}
            className="absolute whitespace-nowrap font-mono text-accent-ink"
            style={{
              right: 2,
              top: 4,
              fontSize: 9,
              letterSpacing: "0.08em",
            }}
          >
            <span className="ruler-digits">
              {[0, 1, 2].map((colIdx) => (
                <span
                  key={colIdx}
                  ref={(el) => {
                    digitColRefs.current[colIdx] = el;
                  }}
                  className="ruler-digit-col"
                >
                  {"0123456789".split("").map((digit) => (
                    <span key={digit}>{digit}</span>
                  ))}
                </span>
              ))}
            </span>
            <span style={{ marginLeft: 2 }}>%</span>
          </span>
        </div>
      </div>

      {/* Hover ghost crosshair */}
      {mode === "full" && (
        <div
          ref={ghostWrapRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 right-0 z-40"
          style={{ width: LAYOUT.railW, height: 0, opacity: 0, top: 0 }}
        >
          <div
            ref={ghostLineRef}
            className="absolute right-0 block bg-ink"
            style={{
              top: -LOOK.ghostThick / 2,
              width: LAYOUT.railW,
              height: LOOK.ghostThick,
              opacity: LOOK.ghostAlpha,
            }}
          />
        </div>
      )}

      {/* Per-letter Bezier flying section headings */}
      <RulerHeadings mode={mode} sections={sections} geom={geom} />
    </>
  );
}
