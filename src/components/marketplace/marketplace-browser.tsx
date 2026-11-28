"use client";

import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  Columns2Icon,
  CopyIcon,
  ExpandIcon,
  LayoutGridIcon,
  PenToolIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { toast } from "@/components/ui";
import { REGISTRY_REPO_URL, REGISTRY_SUBMIT_URL } from "@/config/apps";
import {
  categoryToSlug,
  getTemplateCliCommand,
  getTemplateFrontmatter,
  matchesTemplateSearch,
  parseSearchQuery,
  shortCommit,
  slugToCategory,
  type MarketplaceCatalog,
  type MarketplaceTemplate,
} from "@/lib/marketplace/types";
import { resolveSiteHref, SITES } from "@/lib/sites";
import { useCurrentHost } from "@/lib/use-site-nav";
import { TemplateCard } from "./template-card";
import { MarketplaceHeroArt } from "./marketplace-hero-art";
import {
  MarketplaceSearchDialog,
  SearchShortcutKbd,
} from "./marketplace-search-dialog";
import { TemplatePreviewLightbox } from "./template-preview-lightbox";

type SortKey = "added" | "updated" | "stars" | "name";
type SourceFilter = "all" | "official" | "community";
type ViewMode = "cards" | "split";
type InspectorSnippetTab = "cli" | "frontmatter";

const ITEMS_PER_PAGE = 12;

const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: "added", label: "Newest" },
  { value: "updated", label: "Updated" },
  { value: "stars", label: "Stars" },
  { value: "name", label: "A–Z" },
];

function sortTemplates(
  items: MarketplaceTemplate[],
  sort: SortKey,
): MarketplaceTemplate[] {
  const copy = [...items];
  switch (sort) {
    case "updated":
      return copy.sort(
        (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
      );
    case "stars":
      return copy.sort(
        (a, b) => b.stars - a.stars || a.name.localeCompare(b.name),
      );
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "added":
    default:
      return copy.sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
  }
}

export function MarketplaceBrowser({
  catalog,
}: {
  catalog: MarketplaceCatalog;
}) {
  const searchParams = useSearchParams();
  const host = useCurrentHost();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const initialCategory = slugToCategory(
    searchParams.get("category"),
    catalog.categories,
  );
  const initialQuery = searchParams.get("q") ?? "";
  const initialSortParam = searchParams.get("sort");
  const initialSort: SortKey = SORT_OPTIONS.some(
    (o) => o.value === initialSortParam,
  )
    ? (initialSortParam as SortKey)
    : "added";
  const initialSourceParam = searchParams.get("source");
  const initialSource: SourceFilter =
    initialSourceParam === "official" || initialSourceParam === "community"
      ? initialSourceParam
      : "all";
  const initialView: ViewMode =
    searchParams.get("view") === "split" ? "split" : "cards";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>(initialSource);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [viewMode, setViewMode] = useState<ViewMode>(initialView);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>(
    catalog.templates[0]?.id ?? "",
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorSnippetTab>("cli");
  const [copiedInspector, setCopiedInspector] = useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [lightboxTemplate, setLightboxTemplate] =
    useState<MarketplaceTemplate | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", categoryToSlug(category));
    if (query.trim()) params.set("q", query.trim());
    if (sourceFilter !== "all") params.set("source", sourceFilter);
    if (sort !== "added") params.set("sort", sort);
    if (viewMode !== "cards") params.set("view", viewMode);

    const nextSearch = params.toString();
    const nextUrl = nextSearch
      ? `${window.location.pathname}?${nextSearch}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [category, query, sourceFilter, sort, viewMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchDialogOpen((prev) => !prev);
      } else if (e.key === "/" && !isEditable && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const parsedQuery = useMemo(() => parseSearchQuery(query), [query]);

  const searchAndSourceFiltered = useMemo(() => {
    return catalog.templates.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      return matchesTemplateSearch(item, parsedQuery);
    });
  }, [catalog.templates, sourceFilter, parsedQuery]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of catalog.categories) map.set(cat, 0);
    for (const item of searchAndSourceFiltered) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, [catalog.categories, searchAndSourceFiltered]);

  const filteredTemplates = useMemo(() => {
    const byCategory =
      category === "all"
        ? searchAndSourceFiltered
        : searchAndSourceFiltered.filter((item) => item.category === category);
    return sortTemplates(byCategory, sort);
  }, [searchAndSourceFiltered, category, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(page, totalPages);

  const visibleTemplates = useMemo(() => {
    if (viewMode === "split") return filteredTemplates;
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredTemplates.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTemplates, safePage, viewMode]);

  const activeSplitTemplate = useMemo(() => {
    if (filteredTemplates.length === 0) return null;
    return (
      filteredTemplates.find((t) => t.id === selectedId) ?? filteredTemplates[0]
    );
  }, [filteredTemplates, selectedId]);

  const hasActiveFilters =
    query.trim().length > 0 || category !== "all" || sourceFilter !== "all";

  const handleResetFilters = () => {
    setQuery("");
    setCategory("all");
    setSourceFilter("all");
    setSort("added");
    setPage(1);
  };

  const handleTagClick = (tag: string) => {
    const token = `tag:${tag}`;
    setPage(1);
    setQuery((prev) => {
      const parts = prev.trim().split(/\s+/).filter(Boolean);
      const exists = parts.some(
        (part) => part.toLowerCase() === token.toLowerCase(),
      );
      if (exists) {
        return parts
          .filter((part) => part.toLowerCase() !== token.toLowerCase())
          .join(" ");
      }
      return [...parts, token].join(" ");
    });
  };

  const editorMeta = SITES.find((s) => s.key === "editor")!;
  const editorResolved = resolveSiteHref(editorMeta, host);

  const handleCopyInspector = async (template: MarketplaceTemplate) => {
    const text =
      inspectorTab === "cli"
        ? getTemplateCliCommand(template)
        : getTemplateFrontmatter(template);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedInspector(true);
      toast.success(
        inspectorTab === "cli" ? "Copied CLI command" : "Copied frontmatter",
      );
      window.setTimeout(() => setCopiedInspector(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const handleSplitKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (filteredTemplates.length === 0) return;
    const currentIndex = filteredTemplates.findIndex(
      (t) => t.id === activeSplitTemplate?.id,
    );
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next =
        filteredTemplates[(currentIndex + 1) % filteredTemplates.length];
      if (next) setSelectedId(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev =
        filteredTemplates[
          (currentIndex - 1 + filteredTemplates.length) %
            filteredTemplates.length
        ];
      if (prev) setSelectedId(prev.id);
    }
  };

  return (
    <div className="flex-1 bg-bg text-ink">
      {/* ======================== HERO ======================== */}
      <section className="relative">
        <div className="relative mx-auto max-w-[1280px] border-x border-line">
          <span
            aria-hidden="true"
            className="tick tick-half z-20 -top-[6px] -left-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick tick-half z-20 -top-[6px] -right-[6px]"
          />

          <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex flex-col justify-center px-6 py-10 md:px-10 md:py-14">
              <p className="hud-label text-accent-ink">Template Marketplace</p>
              <h1 className="mt-3 font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink-strong sm:text-5xl">
                Vetted <span className="text-accent-ink">LaTeX templates</span>.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
                Declarative templates with typed schemas and exact-commit
                security scans. Preview pages, copy the CLI command, or open
                directly in the editor.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 border border-invert-bg bg-invert-bg px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-invert-fg transition-opacity hover:opacity-85"
                >
                  Browse
                  {catalog.templates.length > 0
                    ? ` (${catalog.templates.length})`
                    : ""}
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </a>
                <a
                  href={REGISTRY_SUBMIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-accent bg-accent px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90"
                >
                  Submit Template
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="border-t border-line lg:border-t-0 lg:border-l">
              <MarketplaceHeroArt className="h-full" />
            </div>
          </div>
        </div>
      </section>

      {/* ======================== CATALOG (#catalog) ======================== */}
      <section
        id="catalog"
        className="relative scroll-mt-14"
        aria-label="Template catalog"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-line"
        />
        <div className="relative mx-auto max-w-[1280px] border-x border-line">
          <span
            aria-hidden="true"
            className="tick z-20 -top-[5px] -left-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -top-[5px] -right-[6px]"
          />

          {/* Row 1: Unified Search + Source + Sort + View Mode toolbar */}
          <div className="grid border-b border-line bg-bg-raised lg:grid-cols-[minmax(0,1fr)_auto]">
            {/* Search */}
            <div className="relative flex min-w-0 items-center border-b border-line px-4 transition-colors focus-within:bg-bg lg:border-b-0 lg:border-r">
              <SearchIcon
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-faint"
              />
              <label htmlFor="marketplace-search" className="sr-only">
                Search templates
              </label>
              <input
                ref={searchInputRef}
                id="marketplace-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (query) {
                      setQuery("");
                      setPage(1);
                    } else {
                      searchInputRef.current?.blur();
                    }
                  }
                }}
                placeholder="Search templates, tag:thesis, pkg:tikz, @owner…"
                className="h-11 min-w-0 flex-1 bg-transparent px-3 font-mono text-xs text-ink placeholder:text-faint focus:outline-none focus-visible:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="mr-2 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center border border-line text-muted hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              )}
              <SearchShortcutKbd
                onClick={() => setSearchDialogOpen(true)}
                className="hidden shrink-0 sm:inline-flex"
              />
            </div>

            {/* Right controls: Source + Sort + View toggle */}
            <div className="flex flex-wrap items-stretch divide-x divide-line">
              {/* Source segmented switcher */}
              <div
                className="flex items-stretch"
                role="group"
                aria-label="Template source"
              >
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "official", label: "Official" },
                    { value: "community", label: "Community" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={sourceFilter === opt.value}
                    onClick={() => {
                      setSourceFilter(opt.value);
                      setPage(1);
                    }}
                    className={twMerge(
                      "hud-label cursor-pointer border-r border-line px-3.5 py-2.5 last:border-r-0 transition-colors",
                      sourceFilter === opt.value
                        ? "bg-invert-bg text-invert-fg"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="relative flex items-center">
                <label htmlFor="marketplace-sort" className="sr-only">
                  Sort templates
                </label>
                <select
                  id="marketplace-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-11 cursor-pointer appearance-none bg-transparent pl-3.5 pr-8 font-mono text-[11px] uppercase tracking-[0.1em] text-ink focus:outline-none focus-visible:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-bg-raised text-ink"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-faint"
                />
              </div>

              {/* Cards / Split View toggle */}
              <div
                className="ml-auto flex items-stretch"
                role="group"
                aria-label="Catalog layout"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "cards"}
                  onClick={() => setViewMode("cards")}
                  title="Grid view"
                  aria-label="Grid view"
                  className={twMerge(
                    "flex w-11 cursor-pointer items-center justify-center border-r border-line transition-colors",
                    viewMode === "cards"
                      ? "bg-invert-bg text-invert-fg"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <LayoutGridIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "split"}
                  onClick={() => setViewMode("split")}
                  title="Split view"
                  aria-label="Split view"
                  className={twMerge(
                    "flex w-11 cursor-pointer items-center justify-center transition-colors",
                    viewMode === "split"
                      ? "bg-invert-bg text-invert-fg"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <Columns2Icon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Single-line Category Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-line bg-bg px-4 py-2.5 md:px-6">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => {
                setCategory("all");
                setPage(1);
              }}
              className={twMerge(
                "filter-tab cursor-pointer",
                category === "all" && "active",
              )}
            >
              <span>All</span>
              <span className="ml-1.5 opacity-60">
                {searchAndSourceFiltered.length}
              </span>
            </button>

            {catalog.categories.map((cat) => {
              const count = categoryCounts.get(cat) ?? 0;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={twMerge(
                    "filter-tab cursor-pointer",
                    active && "active",
                    count === 0 && !active && "opacity-45",
                  )}
                >
                  <span>{cat}</span>
                  {count > 0 && (
                    <span className="ml-1.5 opacity-60">{count}</span>
                  )}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="hud-label ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1 border border-line bg-bg-raised px-2.5 py-1 text-accent-ink transition-colors hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
              >
                <RotateCcwIcon className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* ======================== RESULTS ======================== */}
          {filteredTemplates.length === 0 ? (
            <div className="px-6 py-16 md:px-10">
              <div className="mx-auto max-w-md border border-line bg-bg-raised p-8 text-center">
                {catalog.templates.length === 0 ? (
                  <>
                    <p className="hud-label text-accent-ink">Registry Open</p>
                    <h2 className="mt-2 font-display text-2xl text-ink-strong">
                      No templates published yet.
                    </h2>
                    <p className="mt-2 text-sm text-muted">
                      Publish a public GitHub template repo through issue
                      automation to list it here.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <a
                        href={REGISTRY_SUBMIT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hud-label inline-flex items-center gap-1.5 border border-accent bg-accent px-4 py-2.5 font-bold text-white hover:opacity-90"
                      >
                        Submit Template
                        <ArrowUpRightIcon className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`${REGISTRY_REPO_URL}/blob/main/SUBMISSION.md`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hud-label inline-flex items-center gap-1.5 border border-line-strong bg-bg px-4 py-2.5 text-ink hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
                      >
                        Checklist
                        <ArrowUpRightIcon className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="hud-label text-faint">No results</p>
                    <h2 className="mt-2 font-display text-xl text-ink-strong">
                      No templates match these filters.
                    </h2>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="hud-label mt-5 cursor-pointer border border-invert-bg bg-invert-bg px-4 py-2.5 font-bold text-invert-fg hover:opacity-85"
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : viewMode === "cards" ? (
            <>
              <div className="grid grid-cols-1 gap-5 bg-bg p-5 sm:grid-cols-2 md:gap-6 md:p-6 lg:grid-cols-3 xl:grid-cols-4">
                {visibleTemplates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onTagClick={handleTagClick}
                    onPreview={setLightboxTemplate}
                  />
                ))}
              </div>

              {filteredTemplates.length > ITEMS_PER_PAGE && (
                <nav
                  aria-label="Template catalog pages"
                  className="flex items-center justify-between gap-4 border-t border-line bg-bg-raised px-6 py-3"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="hud-label cursor-pointer border border-line bg-bg px-3 py-1.5 text-ink hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg disabled:pointer-events-none disabled:opacity-35"
                  >
                    ← Prev
                  </button>
                  <span className="hud-label text-muted">
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="hud-label cursor-pointer border border-line bg-bg px-3 py-1.5 text-ink hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg disabled:pointer-events-none disabled:opacity-35"
                  >
                    Next →
                  </button>
                </nav>
              )}
            </>
          ) : (
            /* ======================== SPLIT VIEW (Portrait Inspector) ======================== */
            <div className="grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
              <div
                className="flex flex-col border-b border-line lg:border-b-0 lg:border-r"
                onKeyDown={handleSplitKeyDown}
              >
                <div
                  role="listbox"
                  aria-label="Template list"
                  className="divide-y divide-line"
                >
                  {filteredTemplates.map((item) => {
                    const isSelected = activeSplitTemplate?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedId(item.id)}
                        className={twMerge(
                          "flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors",
                          item.appClass,
                          isSelected
                            ? "bg-invert-bg text-invert-fg"
                            : "bg-bg hover:bg-bg-raised",
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={twMerge(
                                "h-2 w-2 shrink-0",
                                isSelected ? "bg-accent" : "bg-(--app)",
                              )}
                              aria-hidden="true"
                            />
                            <p
                              className={twMerge(
                                "truncate font-display text-sm font-medium",
                                isSelected
                                  ? "text-invert-fg"
                                  : "text-ink-strong",
                              )}
                            >
                              {item.name}
                            </p>
                          </div>
                          <p
                            className={twMerge(
                              "mt-0.5 truncate pl-4 font-mono text-[11px]",
                              isSelected ? "text-invert-fg/75" : "text-faint",
                            )}
                          >
                            {item.category} · v{item.version}
                          </p>
                        </div>

                        <div
                          className={twMerge(
                            "flex shrink-0 items-center gap-1.5 font-mono text-[11px]",
                            isSelected ? "text-invert-fg" : "text-muted",
                          )}
                        >
                          <StarIcon className="h-3 w-3" />
                          <span>{item.stars}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeSplitTemplate && (
                <aside
                  className={twMerge(
                    "flex flex-col bg-bg-raised",
                    activeSplitTemplate.appClass,
                  )}
                >
                  <div className="grid gap-6 p-6 md:grid-cols-[210px_minmax(0,1fr)] md:p-8">
                    {/* Portrait A4 Preview */}
                    {activeSplitTemplate.previewUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxTemplate(activeSplitTemplate)
                        }
                        aria-label={`Zoom preview for ${activeSplitTemplate.name}`}
                        className="group relative aspect-[210/297] w-full max-w-[210px] cursor-pointer overflow-hidden border border-line-strong bg-white shadow-[0_10px_24px_rgba(0,0,0,0.1)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeSplitTemplate.previewUrl}
                          alt={`${activeSplitTemplate.name} portrait preview`}
                          className="h-full w-full object-cover object-top"
                        />
                        <span className="hud-label absolute right-2 bottom-2 inline-flex items-center gap-1 border border-line-strong bg-bg/95 px-2 py-0.5 text-[10px] text-ink">
                          <ExpandIcon className="h-3 w-3" />
                          Zoom
                        </span>
                      </button>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="hud-label text-(--app-ink)">
                          {activeSplitTemplate.category}
                        </span>
                        <span className="hud-label inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <ShieldCheckIcon className="h-3 w-3" />
                          {shortCommit(activeSplitTemplate.commit)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-ink-strong">
                        {activeSplitTemplate.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {activeSplitTemplate.description}
                      </p>

                      {/* Quick Copy CLI / Frontmatter */}
                      <div className="mt-5 border border-line bg-bg">
                        <div className="flex items-center justify-between border-b border-line bg-bg-sunken">
                          <div className="flex items-stretch">
                            <button
                              type="button"
                              onClick={() => setInspectorTab("cli")}
                              className={twMerge(
                                "hud-label cursor-pointer border-r border-line px-3 py-2 text-[10px]",
                                inspectorTab === "cli"
                                  ? "bg-invert-bg text-invert-fg"
                                  : "text-muted hover:text-ink",
                              )}
                            >
                              CLI
                            </button>
                            <button
                              type="button"
                              onClick={() => setInspectorTab("frontmatter")}
                              className={twMerge(
                                "hud-label cursor-pointer border-r border-line px-3 py-2 text-[10px]",
                                inspectorTab === "frontmatter"
                                  ? "bg-invert-bg text-invert-fg"
                                  : "text-muted hover:text-ink",
                              )}
                            >
                              Frontmatter
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyInspector(activeSplitTemplate)
                            }
                            className="hud-label inline-flex cursor-pointer items-center gap-1.5 border-l border-line px-3 py-2 text-[10px] text-ink hover:bg-invert-bg hover:text-invert-fg"
                          >
                            {copiedInspector ? (
                              <CheckIcon className="h-3 w-3" />
                            ) : (
                              <CopyIcon className="h-3 w-3" />
                            )}
                            {copiedInspector ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="max-h-36 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-ink">
                          <code>
                            {inspectorTab === "cli"
                              ? getTemplateCliCommand(activeSplitTemplate)
                              : getTemplateFrontmatter(activeSplitTemplate)}
                          </code>
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-stretch border-t border-line bg-bg">
                    <Link
                      href={`/marketplace/${encodeURIComponent(activeSplitTemplate.id)}`}
                      className="hud-label inline-flex items-center gap-2 border-r border-line bg-invert-bg px-5 py-3 font-bold text-invert-fg hover:opacity-85"
                    >
                      Details
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>

                    {editorResolved.external ? (
                      <a
                        href={`${editorResolved.href}?template=${encodeURIComponent(activeSplitTemplate.id)}`}
                        className="hud-label inline-flex items-center gap-2 border-r border-line px-4 py-3 text-ink hover:bg-invert-bg hover:text-invert-fg"
                      >
                        <PenToolIcon className="h-3.5 w-3.5" />
                        Open in Editor
                      </a>
                    ) : (
                      <Link
                        href={`${editorResolved.href}?template=${encodeURIComponent(activeSplitTemplate.id)}`}
                        className="hud-label inline-flex items-center gap-2 border-r border-line px-4 py-3 text-ink hover:bg-invert-bg hover:text-invert-fg"
                      >
                        <PenToolIcon className="h-3.5 w-3.5" />
                        Open in Editor
                      </Link>
                    )}

                    <a
                      href={activeSplitTemplate.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hud-label inline-flex items-center gap-1.5 border-r border-line px-4 py-3 text-muted hover:bg-invert-bg hover:text-invert-fg"
                    >
                      GitHub
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ======================== COMPACT PUBLISH STRIP ======================== */}
      <section className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-line"
        />
        <div className="relative mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 border-x border-line bg-bg-raised px-6 py-6 md:px-10">
          <span
            aria-hidden="true"
            className="tick z-20 -top-[5px] -left-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -top-[5px] -right-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-[6px] -left-[6px]"
          />
          <span
            aria-hidden="true"
            className="tick z-20 -bottom-[6px] -right-[6px]"
          />

          <div>
            <p className="hud-label text-accent-ink">Contribute</p>
            <p className="mt-1 text-sm text-muted">
              Host a template on GitHub — CI validates the schema, scans LaTeX
              packages, and pins your exact commit in the registry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={REGISTRY_SUBMIT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-label inline-flex items-center gap-1.5 border border-accent bg-accent px-4 py-2.5 font-bold text-white hover:opacity-90"
            >
              Submit Template
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href={`${REGISTRY_REPO_URL}/blob/main/SUBMISSION.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-label inline-flex items-center gap-1.5 border border-line-strong bg-bg px-4 py-2.5 text-ink hover:border-invert-bg hover:bg-invert-bg hover:text-invert-fg"
            >
              Checklist
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <MarketplaceSearchDialog
        key={searchDialogOpen ? "open" : "closed"}
        open={searchDialogOpen}
        onOpenChange={setSearchDialogOpen}
        catalog={catalog}
        initialQuery={query}
        onApplyCategory={(cat) => {
          setCategory(cat);
          setPage(1);
        }}
        onApplyQuery={(q) => {
          setQuery(q);
          setPage(1);
        }}
      />

      <TemplatePreviewLightbox
        template={lightboxTemplate}
        onClose={() => setLightboxTemplate(null)}
      />
    </div>
  );
}
