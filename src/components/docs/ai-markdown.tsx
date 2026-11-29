"use client";

import { CheckIcon, CopyIcon } from "@/components/icons/streamline-sharp";
import Link from "next/link";
import { type ReactNode, isValidElement, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

function isSafeHref(href: string | undefined): href is string {
  if (!href) return false;
  return (
    href.startsWith("/") ||
    href.startsWith("#") ||
    href.startsWith("https://") ||
    href.startsWith("http://") ||
    href.startsWith("mailto:")
  );
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function CodeBlock({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);

  let language = "";
  if (isValidElement<{ className?: string }>(children)) {
    const match = /language-([\w-]+)/.exec(children.props.className ?? "");
    if (match) language = match[1];
  }

  const rawCode = extractText(children).replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div className="my-3 overflow-hidden border border-line bg-bg">
      <div className="flex items-center justify-between border-b border-line bg-bg-sunken px-2.5 py-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-muted transition-colors hover:text-ink-strong"
        >
          {copied ? (
            <CheckIcon className="h-3 w-3 text-accent-ink" />
          ) : (
            <CopyIcon className="h-3 w-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-[11px] leading-relaxed text-ink">
        {children}
      </pre>
    </div>
  );
}

const MARKDOWN_COMPONENTS: Components = {
  p: ({ children }) => (
    <p className="my-1.5 text-xs leading-relaxed text-ink first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  h1: ({ children }) => (
    <h3 className="mt-3.5 mb-1 font-display text-sm font-medium tracking-[-0.02em] text-ink-strong first:mt-0">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="mt-3.5 mb-1 border-b border-line pb-1 font-display text-[13px] font-medium tracking-[-0.02em] text-ink-strong first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="mt-2.5 mb-1 font-display text-xs font-medium tracking-[-0.015em] text-ink-strong first:mt-0">
      {children}
    </h4>
  ),
  h4: ({ children }) => (
    <h5 className="mt-2 mb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-strong first:mt-0">
      {children}
    </h5>
  ),
  ul: ({ children }) => (
    <ul className="my-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink first:mt-0 last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-1.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-ink first:mt-0 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="marker:text-faint">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border border-line border-l-2 border-l-accent-ink bg-bg px-2.5 py-1.5 text-[11.5px] text-muted">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-2.5 border-t border-line" />,
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="border border-line bg-bg px-1 py-0.5 font-mono text-[11px] text-ink-strong"
        {...props}
      >
        {children}
      </code>
    );
  },
  a: ({ href, children }) => {
    if (!isSafeHref(href)) {
      return <span className="text-ink">{children}</span>;
    }

    const linkClass =
      "font-medium text-accent-ink underline decoration-line-strong underline-offset-3 transition-colors hover:decoration-accent-ink";

    if (href.startsWith("/") || href.startsWith("#")) {
      return (
        <Link href={href} className={linkClass}>
          {children}
        </Link>
      );
    }

    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto border border-line bg-bg">
      <table className="w-full border-collapse text-left text-xs">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="border-b border-line-strong bg-bg-sunken">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="border-r border-line px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted last:border-r-0">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-t border-r border-line px-2.5 py-1.5 text-ink last:border-r-0">
      {children}
    </td>
  ),
};

export function AIMarkdown({ content }: { content: string }) {
  return (
    <div className="min-w-0 wrap-break-word">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={MARKDOWN_COMPONENTS}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
