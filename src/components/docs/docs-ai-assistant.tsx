"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  AlertCircleIcon,
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  RotateCcwIcon,
  SparklesIcon,
  SquareIcon,
  Trash2Icon,
  XIcon,
} from "@/components/icons/streamline-sharp";
import { usePathname } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { twMerge } from "tailwind-merge";
import { AIMarkdown } from "./ai-markdown";
import { Kbd } from "../ui";

const STARTER_PROMPTS: readonly string[] = [
  "How do I build my first PDF?",
  "How does 3-tier Markdown work?",
  "Show the compile API endpoint",
  "How does XMP source recovery work?",
];

function extractMessageText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function formatErrorMessage(error: Error): string {
  const raw = error.message?.trim();
  if (!raw) return "Something went wrong while contacting Gemini.";

  try {
    const parsed = JSON.parse(raw) as { error?: unknown; message?: unknown };
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.trim();
    }
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message.trim();
    }
  } catch {
    // Plain-text error message.
  }

  return raw;
}

export function DocsAIAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pinnedToBottomRef = useRef(true);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    [],
  );

  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    setMessages,
    regenerate,
    clearError,
  } = useChat({ transport });

  const isBusy = status === "submitted" || status === "streaming";

  // Global keyboard shortcuts: Cmd/Ctrl + I toggles the drawer, Esc closes it.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "i") {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Focus composer when opening the drawer.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  // Auto-resize composer textarea cleanly.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [input]);

  // Follow streaming output unless the user scrolled upward to read earlier messages.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !pinnedToBottomRef.current) return;
    container.scrollTop = container.scrollHeight;
  }, [messages, status]);

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    pinnedToBottomRef.current = distanceFromBottom < 48;
  };

  const submitPrompt = (rawText: string) => {
    const text = rawText.trim();
    if (!text || isBusy) return;
    clearError();
    pinnedToBottomRef.current = true;
    void sendMessage({ text }, { body: { currentPage: pathname } });
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitPrompt(input);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitPrompt(input);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  };

  const handleClear = () => {
    if (isBusy) stop();
    clearError();
    setMessages([]);
    textareaRef.current?.focus();
  };

  const handleRetry = () => {
    clearError();
    pinnedToBottomRef.current = true;
    void regenerate({ body: { currentPage: pathname } });
  };

  const noop = () => () => {};

  const isClient = useSyncExternalStore(
      noop,
      () => true,
      () => false,
    );
  const modKey =
    isClient && /Windows|Linux/i.test(navigator.userAgent) ? "CTRL" : "⌘";

  return (
    <>
      {/* Floating bottom-right trigger button (Fumadocs default position, Litho editorial chrome) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Ask AI docs assistant"
        aria-expanded={open}
        aria-controls="litho-docs-ai-panel"
        className={twMerge(
          "group fixed right-5 bottom-5 z-40 inline-flex h-10 cursor-pointer items-stretch border border-line-strong bg-bg-raised text-ink shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition-all duration-150 hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg",
          open && "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        <span className="inline-flex items-center gap-2 px-3.5">
          <SparklesIcon
            aria-hidden="true"
            className="h-3.5 w-3.5 text-accent-ink transition-colors group-hover:text-invert-fg"
          />
          <span className="hud-label font-semibold">Ask AI</span>
        </span>
        <span className="hidden items-center border-l border-line px-2 font-mono text-[10px] tracking-[0.06em] text-faint transition-colors group-hover:border-invert-fg/25 group-hover:text-invert-fg/75 sm:inline-flex">
          <Kbd keys={[modKey, "I"]} />
        </span>
      </button>

      {/* Mobile backdrop scrim; desktop stays side-by-side so docs remain readable */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-x-0 top-[49px] bottom-0 z-40 bg-black/35 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Slide-over Ask AI drawer aligned directly beneath the 49px SiteNav */}
      <aside
        id="litho-docs-ai-panel"
        data-docs-ai-panel="true"
        aria-label="Ask Litho Docs AI"
        aria-hidden={!open}
        inert={!open}
        className={twMerge(
          "fixed top-[49px] right-0 bottom-0 z-50 flex w-full flex-col border-l border-line-strong bg-bg-raised text-ink shadow-[-16px_0_48px_rgba(0,0,0,0.2)] transition-transform duration-200 ease-out sm:w-[440px]",
          open ? "translate-x-0" : "pointer-events-none translate-x-full",
        )}
      >
        {/* 45px header bar aligned with Sidebar / Main / TOC header bars */}
        <div className="flex h-[45px] shrink-0 items-stretch justify-between border-b border-line bg-bg">
          <div className="flex min-w-0 items-center gap-2.5 px-4">
            <SparklesIcon
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-accent-ink"
            />
            <span className="hud-label truncate text-ink-strong">
              DOCS // AI
            </span>
          </div>

          <div className="flex shrink-0 items-stretch">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="inline-flex cursor-pointer items-center gap-1.5 border-l border-line px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg"
              >
                <Trash2Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              title="Close Ask AI (Esc)"
              aria-label="Close Ask AI"
              className="inline-flex w-[45px] cursor-pointer items-center justify-center border-l border-line text-muted transition-colors hover:bg-invert-bg hover:text-invert-fg"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages / empty state */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-5"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-ink-strong">
                  Ask Litho docs
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Grounded in docs &amp; OpenAPI for{" "}
                  <span className="font-mono text-[11px] text-ink">
                    {pathname || "/docs"}
                  </span>
                  .
                </p>
              </div>

              <div>
                <p className="hud-label mb-2 text-[10px] text-faint">Try asking</p>
                <div className="flex flex-col border border-line bg-bg">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitPrompt(prompt)}
                      className="cursor-pointer border-b border-line px-3 py-2 text-left text-xs leading-snug text-ink transition-colors last:border-b-0 hover:bg-invert-bg hover:text-invert-fg"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {messages.map((message, index) => {
                const isUser = message.role === "user";
                const text = extractMessageText(message);
                const isLastMessage = index === messages.length - 1;
                const isStreamingThis =
                  !isUser && isLastMessage && isBusy;

                if (isUser) {
                  return (
                    <div key={message.id} className="flex flex-col items-end">
                      <span className="hud-label mb-1 text-[10px] text-faint">
                        You
                      </span>
                      <div className="max-w-[88%] border border-line-strong bg-bg px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap text-ink-strong">
                        {text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={message.id} className="flex flex-col">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="hud-label inline-flex items-center gap-1.5 text-[10px] text-accent-ink">
                        <SparklesIcon className="h-3 w-3" />
                        Litho AI
                      </span>
                      {!isStreamingThis && text && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(message.id, text)}
                            className="inline-flex cursor-pointer items-center gap-1 border border-line bg-bg px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                          >
                            {copiedId === message.id ? (
                              <CheckIcon className="h-2.5 w-2.5" />
                            ) : (
                              <CopyIcon className="h-2.5 w-2.5" />
                            )}
                            {copiedId === message.id ? "Copied" : "Copy"}
                          </button>
                          {isLastMessage && (
                            <button
                              type="button"
                              onClick={handleRetry}
                              title="Regenerate response"
                              className="inline-flex cursor-pointer items-center gap-1 border border-line bg-bg px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                            >
                              <RotateCcwIcon className="h-2.5 w-2.5" />
                              Retry
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="border-l-2 border-line pl-3.5">
                      {text ? (
                        <AIMarkdown content={text} />
                      ) : isStreamingThis ? (
                        <div className="flex items-center gap-2 py-1">
                          <span className="inline-flex items-center gap-1">
                            <span className="animate-loading-step h-1.5 w-1.5 bg-accent-ink" />
                            <span
                              className="animate-loading-step h-1.5 w-1.5 bg-accent-ink"
                              style={{ animationDelay: "180ms" }}
                            />
                            <span
                              className="animate-loading-step h-1.5 w-1.5 bg-accent-ink"
                              style={{ animationDelay: "360ms" }}
                            />
                          </span>
                          <span className="hud-label text-[10px] text-faint">
                            Searching docs…
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {status === "submitted" &&
                messages[messages.length - 1]?.role === "user" && (
                  <div className="flex flex-col">
                    <span className="hud-label mb-1.5 inline-flex items-center gap-1.5 text-[10px] text-accent-ink">
                      <SparklesIcon className="h-3 w-3" />
                      Litho AI
                    </span>
                    <div className="flex items-center gap-2 border-l-2 border-line py-1 pl-3.5">
                      <span className="inline-flex items-center gap-1">
                        <span className="animate-loading-step h-1.5 w-1.5 bg-accent-ink" />
                        <span
                          className="animate-loading-step h-1.5 w-1.5 bg-accent-ink"
                          style={{ animationDelay: "180ms" }}
                        />
                        <span
                          className="animate-loading-step h-1.5 w-1.5 bg-accent-ink"
                          style={{ animationDelay: "360ms" }}
                        />
                      </span>
                      <span className="hud-label text-[10px] text-faint">
                        Thinking…
                      </span>
                    </div>
                  </div>
                )}

              {error && (
                <div className="border border-danger/50 bg-bg p-3 text-xs text-ink">
                  <div className="flex items-start gap-2">
                    <AlertCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
                    <div className="min-w-0 flex-1">
                      <p className="hud-label text-[10px] text-danger">
                        Request failed
                      </p>
                      <p className="mt-1 leading-relaxed text-muted">
                        {formatErrorMessage(error)}
                      </p>
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 border border-line bg-bg-raised px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                      >
                        <RotateCcwIcon className="h-3 w-3" />
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Composer footer */}
        <form
          onSubmit={handleSubmit}
          className="shrink-0 border-t border-line bg-bg p-3"
        >
          <div className="flex items-end border border-line bg-bg-raised transition-colors focus-within:border-line-strong">
            <label htmlFor="litho-docs-ai-input" className="sr-only">
              Ask a question about Litho documentation
            </label>
            <textarea
              ref={textareaRef}
              id="litho-docs-ai-input"
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask docs…"
              className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent px-3 py-2 text-xs leading-snug text-ink placeholder:text-faint focus:outline-none"
            />
            {isBusy ? (
              <button
                type="button"
                onClick={stop}
                title="Stop generating"
                aria-label="Stop generating"
                className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center border-l border-line bg-invert-bg text-invert-fg transition-opacity hover:opacity-85"
              >
                <SquareIcon className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                title="Send message (Enter)"
                aria-label="Send message"
                className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center border-l border-line bg-invert-bg text-invert-fg transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:bg-bg-sunken disabled:text-faint disabled:opacity-100"
              >
                <ArrowUpIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5 font-mono text-[10px] text-faint">
            <span><Kbd keys={["ENTER"]} /> to send</span>
            <Kbd keys={[modKey, "I"]} />
          </div>
        </form>
      </aside>
    </>
  );
}
