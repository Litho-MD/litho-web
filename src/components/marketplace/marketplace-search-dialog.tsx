"use client";

import {
  ArrowUpRightIcon,
  ChevronRightIcon,
  FileTextIcon,
  FolderIcon,
  SearchIcon,
} from "@/components/icons/streamline-sharp";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { twMerge } from "tailwind-merge";
import { Kbd } from "@/components/ui";
import { REGISTRY_SUBMIT_URL } from "@/config/apps";
import {
  matchesTemplateSearch,
  parseSearchQuery,
  type MarketplaceCatalog,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";

const noop = () => () => {};

/**
 * Exact platform-aware Ctrl / ⌘ + K shortcut chip matching Fumadocs (`SearchTrigger`).
 */
export function SearchShortcutKbd({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) {
  const isClient = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const modKey =
    isClient && /Windows|Linux/i.test(navigator.userAgent) ? "Ctrl" : "⌘";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Open search (${modKey} K)`}
        title={`Search (${modKey} K)`}
        className={twMerge(
          "cursor-pointer transition-opacity hover:opacity-80",
          className,
        )}
      >
        <Kbd keys={[modKey, "K"]} />
      </button>
    );
  }

  return <Kbd keys={[modKey, "K"]} className={className} />;
}

interface SearchOption {
  id: string;
  kind: "template" | "category" | "action";
  title: string;
  subtitle?: string;
  breadcrumbs: string[];
  onSelect: () => void;
}

export function MarketplaceSearchDialog({
  open,
  onOpenChange,
  catalog,
  initialQuery = "",
  onApplyCategory,
  onApplyQuery,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: MarketplaceCatalog;
  initialQuery?: string;
  onApplyCategory: (category: string) => void;
  onApplyQuery: (query: string) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleClose = () => {
    onOpenChange(false);
  };

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open]);

  const options = useMemo<SearchOption[]>(() => {
    const trimmed = search.trim();
    const lower = trimmed.toLowerCase();
    const parsed = parseSearchQuery(trimmed);

    const templateItems: SearchOption[] = catalog.templates
      .filter((t: MarketplaceTemplate) =>
        trimmed ? matchesTemplateSearch(t, parsed) : true,
      )
      .slice(0, 8)
      .map((template) => ({
        id: `tpl:${template.id}`,
        kind: "template",
        title: template.name,
        subtitle: template.description,
        breadcrumbs: ["Templates", template.category],
        onSelect: () => {
          onOpenChange(false);
          router.push(`/marketplace/${encodeURIComponent(template.id)}`);
        },
      }));

    const categoryItems: SearchOption[] = catalog.categories
      .filter((cat) => (!lower ? true : cat.toLowerCase().includes(lower)))
      .slice(0, trimmed ? 5 : 4)
      .map((cat) => ({
        id: `cat:${cat}`,
        kind: "category",
        title: cat,
        subtitle: "Filter catalog by category",
        breadcrumbs: ["Categories"],
        onSelect: () => {
          onApplyCategory(cat);
          onOpenChange(false);
        },
      }));

    const actionItems: SearchOption[] = [];

    if (trimmed) {
      actionItems.push({
        id: `apply:${trimmed}`,
        kind: "action",
        title: `Filter catalog for “${trimmed}”`,
        subtitle: "Apply search query to catalog grid",
        breadcrumbs: ["Search"],
        onSelect: () => {
          onApplyQuery(trimmed);
          onOpenChange(false);
        },
      });
    }

    if (!lower || "submit template publish contribute".includes(lower)) {
      actionItems.push({
        id: "action:submit",
        kind: "action",
        title: "Submit a Template",
        subtitle: "Open GitHub template submission form",
        breadcrumbs: ["Registry"],
        onSelect: () => {
          onOpenChange(false);
          window.open(REGISTRY_SUBMIT_URL, "_blank", "noopener,noreferrer");
        },
      });
    }

    return [...templateItems, ...categoryItems, ...actionItems];
  }, [search, catalog, onApplyCategory, onApplyQuery, onOpenChange, router]);

  const safeActiveIndex =
    options.length === 0 ? -1 : Math.min(activeIndex, options.length - 1);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (e.key === "ArrowDown" && options.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === "ArrowUp" && options.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === "Enter" && safeActiveIndex >= 0) {
        e.preventDefault();
        options[safeActiveIndex]?.onSelect();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, options, safeActiveIndex, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Search marketplace"
    >
      {/* Backdrop matching Fumadocs SearchDialogOverlay */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-xs"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Sharp blocky dialog matching Docs SearchDialogContent */}
      <div className="fixed left-1/2 top-4 z-50 w-[calc(100%-1rem)] max-w-(--breakpoint-sm) -translate-x-1/2 overflow-hidden border border-line-strong bg-bg-raised text-ink shadow-[0_24px_64px_rgba(0,0,0,0.28)] md:top-[calc(50%-250px)]">
        {/* Header */}
        <div className="flex flex-row items-center gap-3 border-b border-line px-4 py-3">
          <SearchIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted"
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls="marketplace-search-list"
            aria-label="Search templates"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none focus-visible:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="shrink-0 cursor-pointer border border-line bg-bg px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div
          id="marketplace-search-list"
          role="listbox"
          aria-label="Search results"
          className="flex max-h-115 w-full flex-col overflow-y-auto p-1"
        >
          {options.length === 0 ? (
            <div
              role="status"
              className="py-12 text-center text-sm text-muted"
            >
              No results found
            </div>
          ) : (
            options.map((item, idx) => {
              const selected = idx === safeActiveIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={twMerge(
                    "relative flex w-full cursor-pointer flex-col gap-0.5 px-3 py-2.5 text-left text-sm transition-colors",
                    selected
                      ? "bg-invert-bg text-invert-fg"
                      : "text-ink hover:bg-bg-sunken",
                  )}
                >
                  <div
                    className={twMerge(
                      "inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest",
                      selected ? "text-invert-fg/70" : "text-faint",
                    )}
                  >
                    {item.breadcrumbs.map((crumb, ci) => (
                      <span
                        key={`${crumb}-${ci}`}
                        className="inline-flex items-center gap-1"
                      >
                        {ci > 0 && <ChevronRightIcon className="size-3" />}
                        {crumb}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.kind === "template" ? (
                      <FileTextIcon className="size-3.5 shrink-0 opacity-75" />
                    ) : item.kind === "category" ? (
                      <FolderIcon className="size-3.5 shrink-0 opacity-75" />
                    ) : (
                      <ArrowUpRightIcon className="size-3.5 shrink-0 opacity-75" />
                    )}
                    <span className="truncate font-medium">{item.title}</span>
                  </div>
                  {item.subtitle && (
                    <p
                      className={twMerge(
                        "truncate pl-5.5 text-xs",
                        selected ? "text-invert-fg/75" : "text-muted",
                      )}
                    >
                      {item.subtitle}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
