"use client";

import { useSyncExternalStore, useState } from "react";
import { twMerge } from "tailwind-merge";
import { CopyIcon } from "@/components/icons/streamline-sharp";

const emptySubscribe = () => () => {};
const getShareUrl = () => window.location.href;

const cellClass =
  "inline-flex h-9 w-full items-center justify-center gap-2 bg-bg px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap text-muted transition-colors duration-150 hover:bg-invert-bg hover:text-invert-fg sm:w-fit";

function socialHrefs(url: string, title: string) {
  const text = `${title} — Litho`;
  return {
    x: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    reddit: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`,
    bluesky: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${text} ${url}`)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  };
}

export function ShareStrip({
  className,
  title,
}: {
  className?: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = useSyncExternalStore(emptySubscribe, getShareUrl, () => "");

  const hrefs = socialHrefs(url, title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url || window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={twMerge(
        "mt-6 grid grid-cols-2 gap-px border border-line bg-line sm:flex sm:w-fit",
        className,
      )}
    >
      <span className="hud-label flex h-9 items-center justify-center bg-bg px-3 text-faint">
        Share
      </span>

      <button
        type="button"
        onClick={copyLink}
        className={cellClass}
        data-track="share"
        data-track-method="copy_link"
      >
        <CopyIcon className="h-3.5 w-3.5" />
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>

      <a
        href={hrefs.x}
        target="_blank"
        rel="noopener noreferrer"
        className={cellClass}
        data-track="share"
        data-track-method="x"
      >
        X
      </a>
      <a
        href={hrefs.reddit}
        target="_blank"
        rel="noopener noreferrer"
        className={cellClass}
        data-track="share"
        data-track-method="reddit"
      >
        Reddit
      </a>
      <a
        href={hrefs.bluesky}
        target="_blank"
        rel="noopener noreferrer"
        className={cellClass}
        data-track="share"
        data-track-method="bluesky"
      >
        Bluesky
      </a>
      <a
        href={hrefs.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className={cellClass}
        data-track="share"
        data-track-method="linkedin"
      >
        LinkedIn
      </a>
    </div>
  );
}
