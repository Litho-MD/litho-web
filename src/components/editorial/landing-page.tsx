"use client";

import {
  ArrowRightIcon,
  AtomIcon,
  BookOpenIcon,
  ClipboardListIcon,
  CpuIcon,
  DatabaseIcon,
  FileCode2Icon,
  FileSearchIcon,
  GitBranchIcon,
  GraduationCapIcon,
  LayersIcon,
  LayoutGridIcon,
  LockIcon,
  NotebookTextIcon,
  PenToolIcon,
  ShieldCheckIcon,
  TerminalIcon,
  type SharpIcon,
} from "@/components/icons/streamline-sharp";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import {
  ActionLink,
  ChoreoSection,
  HeroCanvas,
  HeroWordmark,
  ScrollChoreo,
  ShareStrip,
  SiteFooter,
  SiteNav,
} from "@/components/editorial";
import { DynamicIcon } from "@/components/ui";
import { useCurrentHost } from "@/lib/use-site-nav";
import { CORE_REPO_URL, GITHUB_ORG_URL } from "@/config/apps";
import { resolveSiteHref, SITES, type SiteKey } from "@/lib/sites";

interface DockApp {
  id: string;
  label: string;
  appClass: string;
  icon: SharpIcon;
  site?: SiteKey;
  suffix?: string;
  href?: string;
}

const ECOSYSTEM_DOCK: DockApp[] = [
  {
    id: "editor",
    label: "Editor",
    appClass: "app-editor",
    icon: PenToolIcon,
    site: "editor",
  },
  {
    id: "marketplace",
    label: "Marketplace",
    appClass: "app-marketplace",
    icon: LayoutGridIcon,
    site: "marketplace",
  },
  {
    id: "docs",
    label: "Docs",
    appClass: "app-docs",
    icon: BookOpenIcon,
    site: "docs",
  },
  {
    id: "dialect",
    label: "3-Tier Spec",
    appClass: "app-registry",
    icon: FileCode2Icon,
    site: "docs",
    suffix: "#dialect",
  },
  {
    id: "extractor",
    label: "XMP Extract",
    appClass: "app-extractor",
    icon: FileSearchIcon,
    site: "editor",
    suffix: "?mode=extract",
  },
  {
    id: "validator",
    label: "Validator",
    appClass: "app-validator",
    icon: ShieldCheckIcon,
    site: "docs",
    suffix: "#validation",
  },
  {
    id: "cli",
    label: "Litho CLI",
    appClass: "app-cli",
    icon: TerminalIcon,
    href: CORE_REPO_URL,
  },
  {
    id: "mcp",
    label: "MCP Server",
    appClass: "app-mcp",
    icon: CpuIcon,
    href: CORE_REPO_URL,
  },
];

interface CategoryShowcase {
  number: string;
  id: string;
  appClass: string;
  accentHex: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  description: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  icon: SharpIcon;
  accentTags: string[];
  metaTags: string[];
  query: string;
}

function buildBlackToAccentTables(hex: string) {
  const clean = hex.replace("#", "");
  const cr = parseInt(clean.slice(0, 2), 16) / 255;
  const cg = parseInt(clean.slice(2, 4), 16) / 255;
  const cb = parseInt(clean.slice(4, 6), 16) / 255;

  const stops = 17;
  const edge0 = 0.16;
  const edge1 = 0.44;
  const rVals: string[] = [];
  const gVals: string[] = [];
  const bVals: string[] = [];

  for (let i = 0; i < stops; i++) {
    const x = i / (stops - 1);
    const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    const t = 1 - u * u * (3 - 2 * u);
    const shade = 0.8 + 0.28 * Math.min(x / 0.28, 1);

    const r = Math.max(0, Math.min(1, x * (1 - t) + Math.min(1, cr * shade) * t));
    const g = Math.max(0, Math.min(1, x * (1 - t) + Math.min(1, cg * shade) * t));
    const b = Math.max(0, Math.min(1, x * (1 - t) + Math.min(1, cb * shade) * t));

    rVals.push(r.toFixed(4));
    gVals.push(g.toFixed(4));
    bVals.push(b.toFixed(4));
  }

  return {
    r: rVals.join(" "),
    g: gVals.join(" "),
    b: bVals.join(" "),
  };
}

const FEATURED_CATEGORIES: CategoryShowcase[] = [
  {
    number: "01",
    id: "academic-thesis",
    appClass: "app-thesis",
    accentHex: "#e04f33",
    eyebrow: "Dissertations & FYP",
    titlePrefix: "Academic & ",
    titleAccent: "Thesis",
    description:
      "Book-class theses, final-year project reports, certification pages, TOC/LOF/LOT, citations, and structured appendices.",
    thumbnailSrc: "/images/categories/academic-thesis.webp",
    thumbnailAlt:
      "Open hardcover academic thesis volume resting on a minimal light studio surface",
    icon: GraduationCapIcon,
    accentTags: ["Book Class", "TOC / LOF"],
    metaTags: ["Citations", "Appendices", "Tectonic", "XMP"],
    query: "?category=academic-thesis",
  },
  {
    number: "02",
    id: "assignment-lab",
    appClass: "app-assignment",
    accentHex: "#2f7bf5",
    eyebrow: "Coursework & Labs",
    titlePrefix: "Assignment & ",
    titleAccent: "Lab",
    description:
      "Clean coursework covers, submission metadata tables, numbered question cards, callouts, and syntax-highlighted code.",
    thumbnailSrc: "/images/categories/assignment-lab.webp",
    thumbnailAlt:
      "Minimal matte coursework folio beside a brushed metal technical pen on a clean desk",
    icon: ClipboardListIcon,
    accentTags: ["Cover Sheet", "Problem Sets"],
    metaTags: ["Code Blocks", "Tables", "Tectonic", "XMP"],
    query: "?category=assignment-lab",
  },
  {
    number: "03",
    id: "notes-study",
    appClass: "app-notes",
    accentHex: "#10b981",
    eyebrow: "Technical Guides",
    titlePrefix: "Notes & ",
    titleAccent: "Study",
    description:
      "Lecture notes, cheat sheets, and study guides featuring alerts, keycaps, 3-state checklists, and definition lists.",
    thumbnailSrc: "/images/categories/notes-study.webp",
    thumbnailAlt:
      "Open ruled study notebook with a black woven bookmark ribbon in soft directional studio light",
    icon: NotebookTextIcon,
    accentTags: ["Cheat Sheets", "Keycaps"],
    metaTags: ["Alerts", "Checklists", "Definitions", "XMP"],
    query: "?category=notes-study",
  },
  {
    number: "04",
    id: "book-guide",
    appClass: "app-physics",
    accentHex: "#f59e0b",
    eyebrow: "Long-Form & Illustrated",
    titlePrefix: "Book & ",
    titleAccent: "Guide",
    description:
      "Multi-chapter handbooks, documentation books, and illustrated editions with vector TikZ artwork and callout panels.",
    thumbnailSrc: "/images/categories/book-guide.webp",
    thumbnailAlt:
      "Stack of minimalist white hardcover monographs with crisp typographic spines",
    icon: AtomIcon,
    accentTags: ["Multi-Chapter", "TikZ Art"],
    metaTags: ["Handbooks", "Callouts", "Vector", "XMP"],
    query: "?category=book-guide",
  },
];

const CATEGORY_ACCENT_FILTERS = FEATURED_CATEGORIES.map((cat) => ({
  id: `cat-black-accent-${cat.id}`,
  tables: buildBlackToAccentTables(cat.accentHex),
}));

const MORE_CATEGORIES: ReadonlyArray<{ label: string; query: string }> = [
  { label: "Paper & Journal", query: "?category=paper-journal" },
  { label: "Presentation", query: "?category=presentation" },
  { label: "Report & Proposal", query: "?category=report-proposal" },
  { label: "Resume & CV", query: "?category=resume-cv" },
];

interface PrincipleItem {
  number: string;
  title: string;
  description: string;
  icon: SharpIcon;
}

const PRINCIPLES: PrincipleItem[] = [
  {
    number: "01",
    title: "Three-tier Markdown",
    description:
      "CommonMark baseline, built-in technical extensions, and template-declared shortcodes. Zero raw LaTeX inside your content files.",
    icon: LayersIcon,
  },
  {
    number: "02",
    title: "Lossless XMP recovery",
    description:
      "Every compiled PDF embeds its exact Markdown source inside ISO 16684-1 XMP metadata. Extract it back bit-for-bit at any time.",
    icon: FileSearchIcon,
  },
  {
    number: "03",
    title: "Declarative & sandboxed",
    description:
      "Templates are pure manifest.json, schema.json, and LaTeX statically scanned against forbidden TeX primitives and a 53-package allowlist.",
    icon: LockIcon,
  },
  {
    number: "04",
    title: "Exact-commit registry",
    description:
      "Community templates stay in their own public GitHub repos and publish via automated issue checks pinned to exact reviewed commit SHAs.",
    icon: DatabaseIcon,
  },
  {
    number: "05",
    title: "Local & browser ready",
    description:
      "The same deterministic pipeline powers the local Python CLI, sandboxed Tectonic worker, browser editor, and AI MCP server.",
    icon: FileCode2Icon,
  },
  {
    number: "06",
    title: "Open source & free",
    description:
      "Every schema, grammar rule, template, and workflow lives on GitHub under permissive licenses. Read it, fork it, self-host it.",
    icon: GitBranchIcon,
  },
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function LandingPage() {
  const host = useCurrentHost();

  const resolveLink = (siteKey: SiteKey, suffix = "") => {
    const meta = SITES.find((s) => s.key === siteKey)!;
    const res = resolveSiteHref(meta, host);
    return { href: `${res.href}${suffix}`, external: res.external };
  };

  return (
    <>
      <SiteNav active="home" />

      <main id="main">
        {/* ======================== HERO ======================== */}
        <section id="hero" data-ruler-label="LITHO" className="relative">
          <div className="relative flex min-h-[calc(100svh-3rem)] flex-col">
            <HeroCanvas />

            <div className="pointer-events-none relative z-40 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-6 py-28 md:px-10 md:py-10">
              <div
                data-reveal-group="true"
                className="relative flex w-full max-w-2xl flex-col items-center text-center"
              >
                <div
                  aria-hidden="true"
                  className="absolute"
                  style={{
                    inset: "-88px -128px",
                    background:
                      "radial-gradient(closest-side, color-mix(in srgb, var(--bg) 82%, transparent), transparent)",
                  }}
                />

                <HeroWordmark />

                <h1
                  data-reveal="true"
                  className="relative mt-8 font-display text-3xl font-medium leading-[1.05] tracking-[-0.03em] text-ink-strong sm:text-4xl"
                >
                  Markdown in. LaTeX out.
                </h1>

                <p
                  data-reveal="true"
                  className="relative mt-4 max-w-md text-lg leading-relaxed text-muted"
                >
                  Litho builds open-source, template-driven publishing tools.
                  Write plain 3-tier Markdown and compile reproducible PDFs with
                  lossless source recovery.
                </p>

                <div
                  data-reveal="true"
                  className="pointer-events-auto relative mt-7 flex w-full justify-center"
                >
                  <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center sm:max-w-none">
                    <div className="flex w-full flex-col gap-3 max-sm:*:w-full sm:flex-row sm:flex-wrap sm:items-start sm:justify-center">
                      <ActionLink site="editor" variant="primary" size="lg">
                        <PenToolIcon className="h-4 w-4" />
                        Open Web Editor
                      </ActionLink>
                      <ActionLink
                        site="marketplace"
                        variant="outline"
                        size="lg"
                      >
                        <LayoutGridIcon className="h-4 w-4" />
                        Explore Templates
                      </ActionLink>
                    </div>
                  </div>
                </div>

                <p
                  data-reveal="true"
                  className="pointer-events-auto relative mt-5 text-balance leading-relaxed text-muted"
                >
                  Looking for the local compiler or MCP tools?{" "}
                  <a
                    href={CORE_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-current"
                  >
                    See Litho Core
                  </a>
                  .
                </p>

                <div
                  data-reveal="true"
                  className="pointer-events-auto relative mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
                >
                  <a
                    href="https://github.com/Litho-MD"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hud-label flex items-center gap-1.5 text-faint hover:text-ink"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    Open source on GitHub
                  </a>
                  <p className="hud-label text-faint">3-Tier Dialect</p>
                  <p className="hud-label text-faint">Lossless ISO XMP</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================== 01 / ECOSYSTEM ======================== */}
        <ChoreoSection
          id="ecosystem"
          rulerLabel="Ecosystem"
          number="01"
          eyebrow="The Ecosystem"
          tagline="Open source · Declarative LaTeX · Sandboxed"
        >
          <div className="px-6 py-14 md:px-10 md:py-20 xl:flex xl:items-center xl:justify-between xl:gap-12">
            <div className="min-w-0">
              <h2
                data-reveal="true"
                className="max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink-strong sm:text-5xl md:text-6xl"
              >
                One dialect.{" "}
                <span className="whitespace-nowrap">
                  Every{" "}
                  <span className="text-accent-ink">surface</span>.
                </span>
              </h2>

              <p
                data-reveal="true"
                className="mt-5 max-w-xl text-lg leading-relaxed text-muted"
              >
                Browser editor, vetted template marketplace, dialect
                documentation, exact-commit JSON registry, local Python CLI,
                sandboxed Tectonic compiler, XMP source extractor, and MCP
                server. Built from scratch for reproducible technical
                publishing.
              </p>

              <div data-reveal="true" className="mt-8">
                <div className="flex flex-col gap-3">
                  <div className="flex w-full flex-col gap-3 max-sm:*:w-full sm:flex-row sm:flex-wrap sm:items-start">
                    <ActionLink site="editor" variant="primary" size="lg">
                      <PenToolIcon className="h-4 w-4" />
                      Launch Editor
                    </ActionLink>
                    <ActionLink site="marketplace" variant="outline" size="lg">
                      <LayoutGridIcon className="h-4 w-4" />
                      Explore Templates
                    </ActionLink>
                    <ActionLink
                      href={GITHUB_ORG_URL}
                      external
                      variant="outline"
                      size="lg"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      Browse on GitHub
                    </ActionLink>
                  </div>
                </div>
              </div>

              <p
                data-reveal="true"
                className="mt-5 max-w-xl leading-relaxed text-muted"
              >
                <span className="text-ink">Zero raw TeX in content:</span>{" "}
                authors write clean Markdown while template maintainers define
                typed frontmatter schemas and declarative LaTeX layouts.
              </p>

              <div data-reveal="true">
                <ShareStrip title="One dialect. Every surface." />
              </div>
            </div>

            {/* Right ecosystem app dock */}
            <nav
              aria-label="Litho Ecosystem"
              data-reveal="true"
              className="mt-12 grid w-full max-w-md grid-cols-4 gap-x-4 gap-y-6 xl:mt-0 xl:w-[420px] xl:shrink-0"
            >
              {ECOSYSTEM_DOCK.map((item) => {
                const target = item.site
                  ? resolveLink(item.site, item.suffix ?? "")
                  : { href: item.href ?? "/", external: true };
                const newTab = !item.site;

                const inner = (
                  <>
                    <span
                      className={twMerge(
                        "flex h-14 w-14 items-center justify-center border border-line bg-bg-raised text-(--app-ink) shadow-[0_6px_14px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-(--app) sm:h-16 sm:w-16",
                      )}
                    >
                      <DynamicIcon icon={item.icon} className="h-6 w-6" />
                    </span>
                    <span className="text-center text-xs font-medium text-muted transition-colors group-hover:text-(--app-ink)">
                      {item.label}
                    </span>
                  </>
                );

                const cls = twMerge(
                  "group flex flex-col items-center gap-2",
                  item.appClass,
                );

                return target.external ? (
                  <a
                    key={item.id}
                    href={target.href}
                    target={newTab ? "_blank" : undefined}
                    rel={newTab ? "noopener noreferrer" : undefined}
                    className={cls}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link key={item.id} href={target.href} className={cls}>
                    {inner}
                  </Link>
                );
              })}
            </nav>
          </div>
        </ChoreoSection>

        {/* ======================== 02 / TEMPLATE CATEGORIES ======================== */}
        <ChoreoSection
          id="lineup"
          rulerLabel="Categories"
          number="02"
          eyebrow="Template Categories"
          tagline="Browse declarative LaTeX layouts by category"
        >
          {/* SVG color-transfer filters mapping black regions in category photography to each card's accent */}
          <svg
            aria-hidden="true"
            focusable="false"
            width="0"
            height="0"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden"
          >
            <defs>
              {CATEGORY_ACCENT_FILTERS.map(({ id, tables }) => (
                <filter
                  key={id}
                  id={id}
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                  colorInterpolationFilters="sRGB"
                >
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer>
                    <feFuncR type="table" tableValues={tables.r} />
                    <feFuncG type="table" tableValues={tables.g} />
                    <feFuncB type="table" tableValues={tables.b} />
                  </feComponentTransfer>
                </filter>
              ))}
            </defs>
          </svg>

          <div className="overflow-hidden bg-bg">
            <div
              data-reveal-group="true"
              className="-mr-px -mb-px grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
            >
              {FEATURED_CATEGORIES.map((cat) => {
                const target = resolveLink("marketplace", cat.query);

                const cardContent = (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-(--app) transition-transform duration-300 group-hover:scale-x-100"
                    />

                    {/* Top index & category eyebrow bar */}
                    <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-3">
                      <span className="hud-label bg-(--app) px-2 py-1 font-bold text-black">
                        {cat.number}
                      </span>
                      <p className="hud-label truncate text-faint">
                        {cat.eyebrow}
                      </p>
                    </div>

                    {/* Minimal editorial photography thumbnail for this category */}
                    <div className=" relative aspect-[16/10] overflow-hidden border-b border-line bg-bg-sunken">
                      <div className="category-thumb-mono h-full w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cat.thumbnailSrc}
                          alt={cat.thumbnailAlt}
                          width={1280}
                          height={800}
                          loading="lazy"
                          decoding="async"
                          style={{
                            filter: `url(#cat-black-accent-${cat.id})`,
                          }}
                          className="category-thumb-img h-full w-full object-cover object-center"
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className="category-thumb-veil pointer-events-none absolute inset-0"
                      />
                    </div>

                    {/* Card body with floating icon badge, split-color title, and spec chips */}
                    <div className="flex flex-1 flex-col px-6 pb-6 md:px-7 md:pb-7">
                      <span className="relative z-10 -mt-7 flex h-14 w-14 shrink-0 items-center justify-center border border-line bg-bg-raised text-(--app-ink) shadow-[0_6px_16px_rgba(0,0,0,0.16)] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-(--app)">
                        <DynamicIcon icon={cat.icon} className="h-6 w-6" />
                      </span>

                      <h3 className="mt-4 leading-none">
                        <span className="font-display text-2xl font-medium tracking-[-0.03em] text-ink-strong sm:text-3xl">
                          {cat.titlePrefix}
                          <span className="text-(--app-ink)">
                            {cat.titleAccent}
                          </span>
                        </span>
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {cat.description}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-1.5">
                        {cat.accentTags.map((tag) => (
                          <span
                            key={tag}
                            className="flex w-fit items-center rounded-none border border-line bg-bg-sunken px-1.5 py-px font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-(--app-ink)"
                          >
                            {tag}
                          </span>
                        ))}
                        {cat.metaTags.map((tag) => (
                          <span
                            key={tag}
                            className="flex w-fit items-center rounded-none border border-line bg-bg-sunken px-1.5 py-px font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <span className="hud-label mt-auto flex items-center gap-1.5 pt-6 text-muted transition-colors group-hover:text-ink">
                        Browse {cat.titlePrefix}
                        {cat.titleAccent}
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </>
                );

                const cardClass = twMerge(
                  "group relative flex h-full flex-col bg-bg",
                  cat.appClass,
                );

                return (
                  <div
                    key={cat.id}
                    data-reveal="true"
                    className="h-full border-r border-b border-line bg-bg"
                  >
                    {target.external ? (
                      <a href={target.href} className={cardClass}>
                        {cardContent}
                      </a>
                    ) : (
                      <Link href={target.href} className={cardClass}>
                        {cardContent}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Remaining marketplace categories strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-bg-raised px-6 py-4 md:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="hud-label mr-2 text-faint">More categories</span>
              {MORE_CATEGORIES.map((item) => {
                const target = resolveLink("marketplace", item.query);
                const chipClass =
                  "border border-line bg-bg px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-muted transition-colors hover:border-line-strong hover:bg-invert-bg hover:text-invert-fg";
                return target.external ? (
                  <a key={item.label} href={target.href} className={chipClass}>
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={target.href}
                    className={chipClass}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <ActionLink site="marketplace" variant="ghost" size="sm">
              All Categories
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </ActionLink>
          </div>
        </ChoreoSection>

        {/* ======================== 03 / PRINCIPLES ======================== */}
        <ChoreoSection
          id="principles"
          rulerLabel="Principles"
          number="03"
          eyebrow="Principles"
          tagline="Shared by every template"
        >
          <div className="px-6 py-14 md:px-10 md:py-20">
            <h2
              data-reveal="true"
              className="max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink-strong sm:text-5xl md:text-6xl"
            >
              Built the <span className="text-accent-ink">reproducible</span>{" "}
              way.
            </h2>
            <p
              data-reveal="true"
              className="mt-5 max-w-xl text-lg leading-relaxed text-muted"
            >
              Every Litho template, document, and compilation worker is held to
              the same declarative, auditable rules.
            </p>
          </div>

          <div className="overflow-hidden border-t border-line bg-bg">
            <ol
              data-reveal-group="true"
              className="-mr-px -mb-px grid md:grid-cols-3"
            >
              {PRINCIPLES.map((item) => (
                <li
                  key={item.number}
                  data-reveal="true"
                  className="border-r border-b border-line bg-bg p-6 md:p-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-10 w-10 items-center justify-center border border-line text-accent-ink">
                      <DynamicIcon icon={item.icon} className="h-4 w-4" />
                    </span>
                    <p className="hud-label text-faint">{item.number}</p>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-medium tracking-[-0.02em] text-ink-strong">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </ChoreoSection>

        {/* ======================== 04 / BROWSER EDITOR SPOTLIGHT ======================== */}
        <ChoreoSection
          id="studio"
          rulerLabel="Editor"
          number="04"
          eyebrow="Litho Editor"
          tagline="Live Markdown & PDF studio"
        >
          <div className="flex flex-col items-center bg-bg-sunken px-6 py-16 text-center md:px-10 md:py-24">
            <p data-reveal="true" className="hud-label text-accent-ink">
              Also in Litho
            </p>
            <h2
              data-reveal="true"
              className="mt-6 max-w-3xl text-balance font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink-strong sm:text-5xl md:text-6xl"
            >
              The live studio for{" "}
              <span className="font-serif font-normal italic">
                Markdown and PDF
              </span>
              .
            </h2>
            <p
              data-reveal="true"
              className="mt-5 max-w-xl text-lg leading-relaxed text-muted"
            >
              Compose 3-tier Markdown with schema-validated frontmatter, preview
              compiled LaTeX pages side-by-side, or drop any Litho PDF to
              extract its exact source instantly.
            </p>
            <div
              data-reveal="true"
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <ActionLink site="editor" variant="primary" size="lg">
                Open Web Editor
              </ActionLink>
              <ActionLink site="docs" variant="outline" size="lg">
                Read the Docs
              </ActionLink>
            </div>
          </div>
        </ChoreoSection>

        {/* ======================== 05 / CLOSING CTA ======================== */}
        <ChoreoSection id="start" rulerLabel="Publish">
          <div className="flex flex-col items-center px-6 py-20 text-center md:py-28">
            <p className="hud-label text-faint">Open source · Free</p>
            <h2
              data-reveal="true"
              className="mt-6 max-w-4xl font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-ink-strong sm:text-6xl md:text-7xl"
            >
              Publish it <span className="text-accent-ink">with Litho</span>.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Write in plain Markdown, compile with declarative LaTeX templates,
              and recover your exact source from any Litho PDF.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <ActionLink site="editor" variant="primary" size="lg">
                <PenToolIcon className="h-4 w-4" />
                Open Web Editor
              </ActionLink>
              <ActionLink
                href={CORE_REPO_URL}
                external
                variant="outline"
                size="lg"
              >
                <GitHubIcon className="h-4 w-4" />
                View on GitHub
              </ActionLink>
            </div>
          </div>
        </ChoreoSection>
      </main>

      <SiteFooter />
      <ScrollChoreo />
    </>
  );
}
