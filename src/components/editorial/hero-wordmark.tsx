"use client";

import { useEffect, useRef, useState } from "react";
import { LithoMark } from "./litho-mark";
import {
  heroWordmark,
  WORDMARK_STRETCH,
  WORDMARK_WEIGHT,
} from "./ruler-state";

const LETTERS = ["I", "T", "H", "O"];
const LOGO_CAP = 0.76;
const LOGO_ASPECT = 280 / 312;
const LOGO_PAD = 0.04;

const LETTER_SHADOW =
  "0 0 0.6vw color-mix(in srgb, var(--bg) 92%, transparent), 0 0.25vw 2.4vw color-mix(in srgb, var(--bg) 78%, transparent), 0 0.4vw 5vw color-mix(in srgb, var(--bg) 55%, transparent)";

/**
 * Giant expanded Archivo wordmark matching getartcraft.com's hero lockup.
 * Measures exact per-glyph screen coordinates and advance metrics into `heroWordmark`
 * so `RulerScrollbar` can morph `LITHO` letter-by-letter out of the Hero and into the
 * top-right ruler heading stack as the user scrolls down.
 */
export function HeroWordmark() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [fontPx, setFontPx] = useState(0);

  // Measure container width so the wordmark fills its box accurately on any viewport
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let cancelled = false;

    const computeSize = () => {
      if (cancelled) return;
      const probe = document.createElement("span");
      probe.style.cssText =
        "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px;line-height:1;";
      probe.style.fontFamily = "var(--font-archivo), system-ui, sans-serif";
      probe.style.fontWeight = String(WORDMARK_WEIGHT);
      probe.style.fontStretch = `${WORDMARK_STRETCH}%`;
      probe.textContent = LETTERS.join("");
      document.body.appendChild(probe);
      const restWidth = probe.getBoundingClientRect().width;
      probe.remove();

      const containerW = el.clientWidth;
      if (restWidth > 0 && containerW > 0) {
        const computed =
          Math.round(
            (containerW / (restWidth / 100 + LOGO_CAP * LOGO_ASPECT + LOGO_PAD)) *
              10,
          ) / 10;
        // Cap slightly so 5-letter LITHO stays balanced and heroic
        setFontPx(Math.min(computed, Math.round(containerW * 0.24)));
      }
    };

    const fontsReady = document.fonts?.ready;
    if (fontsReady) {
      fontsReady.then(computeSize).catch(computeSize);
    } else {
      computeSize();
    }

    const ro = new ResizeObserver(computeSize);
    ro.observe(el);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  // Register live glyph DOM nodes & document-space anchor positions into `heroWordmark`
  useEffect(() => {
    if (!fontPx) return;
    const totalGlyphs = 1 + LETTERS.length;
    const els = letterRefs.current.filter(
      (n): n is HTMLSpanElement => n !== null,
    );
    if (els.length !== totalGlyphs) return;

    const measureGlyphs = () => {
      for (const el of els) {
        el.style.transform = "";
        el.style.fontWeight = "";
        el.style.fontStretch = "";
        el.style.width = "";
      }
      const rects = els.map((el) => el.getBoundingClientRect());
      els.forEach((el, i) => {
        el.style.width = `${rects[i].width}px`;
      });

      const scrollY = window.scrollY;
      heroWordmark.els = els;
      heroWordmark.baseX = rects.map((r) => r.left + r.width / 2);
      heroWordmark.baseDocY = rects.map((r) => r.top + r.height / 2 + scrollY);

      const adv = rects.map((r) => r.width / fontPx);
      const cum: number[] = [];
      let sum = 0;
      for (const a of adv) {
        cum.push(sum);
        sum += a;
      }
      heroWordmark.metrics = { adv, cum, total: sum };
      heroWordmark.fontPx = fontPx;
      heroWordmark.ready = true;
    };

    measureGlyphs();
    window.addEventListener("resize", measureGlyphs);
    return () => {
      window.removeEventListener("resize", measureGlyphs);
      heroWordmark.ready = false;
      heroWordmark.els = [];
    };
  }, [fontPx]);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative z-40 w-full"
      style={{ containerType: "inline-size" }}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-x-[6%] -inset-y-[34%]"
        style={{
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          maskImage: "radial-gradient(closest-side, black 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, black 45%, transparent 100%)",
        }}
      />
      <div
        role="img"
        aria-label="LITHO"
        className="relative flex items-baseline justify-center whitespace-pre text-ink-strong"
        style={{
          fontFamily: "var(--font-archivo), system-ui, sans-serif",
          fontWeight: WORDMARK_WEIGHT,
          fontStretch: `${WORDMARK_STRETCH}%`,
          fontSize: fontPx ? `${fontPx}px` : "21cqw",
          lineHeight: 1,
        }}
      >
        <span
          ref={(el) => {
            letterRefs.current[0] = el;
          }}
          aria-hidden="true"
          className="wm-letter inline-flex items-baseline justify-center"
          style={{
            paddingRight: `${LOGO_PAD}em`,
            willChange: "transform, opacity",
            filter:
              "drop-shadow(0 0 0.3vw color-mix(in srgb, var(--bg) 85%, transparent)) drop-shadow(0 0 1.6vw color-mix(in srgb, var(--bg) 60%, transparent))",
          }}
        >
          <LithoMark
            accentTop
            style={{
              width: `${LOGO_CAP * LOGO_ASPECT}em`,
              height: `${LOGO_CAP}em`,
              transform: "translateY(0.02em)",
            }}
          />
        </span>
        {LETTERS.map((ch, idx) => (
          <span
            key={`${ch}-${idx}`}
            ref={(el) => {
              letterRefs.current[idx + 1] = el;
            }}
            aria-hidden="true"
            className="wm-letter inline-block text-center"
            style={{
              willChange: "transform, opacity",
              textShadow: LETTER_SHADOW,
            }}
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}
