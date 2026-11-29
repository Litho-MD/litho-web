"use client";

import { MoonIcon, SunIcon } from "@/components/icons/streamline-sharp";
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

const STORAGE_KEY = "litho-theme";
let animTimeout = 0;

function readActiveTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const sync = () => setTheme(readActiveTheme());
    sync();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => {
      mq.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);

  const handleToggle = () => {
    const next = readActiveTheme() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-anim");
    window.clearTimeout(animTimeout);
    animTimeout = window.setTimeout(() => {
      root.classList.remove("theme-anim");
    }, 450);
    // Force layout flush before flipping custom properties so @property transitions animate smoothly.
    void root.offsetWidth;
    root.setAttribute("data-theme", next);
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(
        new StorageEvent("storage", { key: STORAGE_KEY, newValue: next }),
      );
    } catch {
      // Ignore storage errors.
    }
    setTheme(next);
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={twMerge(
        "invert-block flex cursor-pointer items-center justify-center text-muted hover:text-invert-fg",
        className,
      )}
    >
      {isDark ? (
        <SunIcon aria-hidden="true" className="h-4 w-4" />
      ) : (
        <MoonIcon aria-hidden="true" className="h-4 w-4" />
      )}
    </button>
  );
}
