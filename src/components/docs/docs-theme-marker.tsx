"use client";

import { useEffect } from "react";

/**
 * Marks `<html>` while inside `/docs` so Radix/Base UI portaled surfaces
 * (Search dialog, Open-in-Claude popover, mobile drawer, OpenAPI menus)
 * inherit the exact same blocky 0px architectural theme as `#nd-docs-layout`.
 */
export function DocsThemeMarker() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-docs-theme", "editorial");
    return () => {
      root.removeAttribute("data-docs-theme");
    };
  }, []);

  return null;
}
