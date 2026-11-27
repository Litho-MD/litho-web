"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { isScrollExcludedRoute, lenisRef } from "./ruler-state";

/**
 * Smooth inertia scrolling provider powered by Lenis (exact match to getartcraft.com:
 * `lerp: 0.12`, `anchors: true`, automatic scroll reset on route transitions, and
 * full `prefers-reduced-motion` respect).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);
  const popNavigationRef = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      popNavigationRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (pathname === prevPathRef.current) return;
    prevPathRef.current = pathname;
    const isPop = popNavigationRef.current;
    popNavigationRef.current = false;
    if (!isPop && !window.location.hash) {
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    }
  }, [pathname]);

  useEffect(() => {
    if (
      isScrollExcludedRoute(pathname) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.12,
      anchors: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
      lenis.destroy();
    };
  }, [pathname]);

  return <>{children}</>;
}
