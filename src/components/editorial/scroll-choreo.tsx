"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll-driven architectural choreography inspired by getartcraft.com:
 * - Draws hairline section rules left-to-right ([data-draw-rule])
 * - Pops corner registration ticks ([data-draw-tick])
 * - Fades & unblurs sticky eyebrows and staggered [data-reveal] groups
 *
 * Mount inside the hydrated page/shell component (not as a sibling of `{children}`
 * in RootLayout) so it never mutates `[data-reveal]` attributes before selective
 * hydration of the route segment completes.
 */
export function ScrollChoreo() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const root = document.documentElement;
    root.setAttribute("data-choreo-ready", "true");

    const observedChoreo = new WeakSet<Element>();
    const observedReveals = new WeakSet<Element>();
    const timers: number[] = [];
    const delayedEls: HTMLElement[] = [];

    const choreoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-choreo-entered", "true");
            choreoObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    const observeRevealElement = (el: HTMLElement, delayMs?: number) => {
      if (observedReveals.has(el)) return;
      observedReveals.add(el);
      if (delayMs !== undefined) {
        el.style.transitionDelay = `${delayMs}ms`;
        delayedEls.push(el);
      }
      // Immediately reveal elements already scrolled above the viewport
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) {
        el.setAttribute("data-revealed", "true");
        return;
      }
      revealObserver.observe(el);
    };

    const scan = () => {
      const choreoEls = document.querySelectorAll<HTMLElement>("[data-choreo]");
      choreoEls.forEach((el) => {
        if (observedChoreo.has(el)) return;
        observedChoreo.add(el);
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0) {
          el.setAttribute("data-choreo-entered", "true");
          return;
        }
        choreoObserver.observe(el);
      });

      // Apply horizontal left-to-right stagger inside [data-reveal-group] containers
      const groups = document.querySelectorAll<HTMLElement>("[data-reveal-group]");
      groups.forEach((group) => {
        const children = Array.from(
          group.querySelectorAll<HTMLElement>("[data-reveal]"),
        );
        if (!children.length) return;

        if (group.closest("#hero")) {
          children.forEach((el, idx) => {
            if (observedReveals.has(el)) return;
            observedReveals.add(el);
            el.style.transitionDelay = `${idx * 75}ms`;
            delayedEls.push(el);
            const timer = window.setTimeout(() => {
              el.setAttribute("data-revealed", "true");
            }, 40 + idx * 75);
            timers.push(timer);
          });
          return;
        }

        const groupRect = group.getBoundingClientRect();
        children.forEach((el, idx) => {
          const rect = el.getBoundingClientRect();
          const frac =
            groupRect.width > 0
              ? Math.max(0, Math.min(1, (rect.left - groupRect.left) / groupRect.width))
              : (idx % 4) * 0.25;
          observeRevealElement(el, Math.round(frac * 180));
        });
      });

      const standaloneReveals = document.querySelectorAll<HTMLElement>(
        "[data-reveal]:not([data-reveal-group] [data-reveal])",
      );
      standaloneReveals.forEach((el) => observeRevealElement(el));
    };

    scan();

    // Re-scan if hydration/client updates replace or insert [data-reveal] / [data-choreo] nodes
    let rafScan = 0;
    const mutationObserver = new MutationObserver(() => {
      if (rafScan) return;
      rafScan = window.requestAnimationFrame(() => {
        rafScan = 0;
        scan();
      });
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafScan) window.cancelAnimationFrame(rafScan);
      mutationObserver.disconnect();
      choreoObserver.disconnect();
      revealObserver.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      delayedEls.forEach((el) => {
        el.style.transitionDelay = "";
      });
      root.removeAttribute("data-choreo-ready");
    };
  }, [pathname]);

  return null;
}
