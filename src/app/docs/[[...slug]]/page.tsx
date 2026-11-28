import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OpenAPIPage } from "@/components/docs/api-page";
import { SiteFooter } from "@/components/editorial";
import { getMarkdownUrl, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

const DOCS_REPO_BLOB_BASE =
  "https://github.com/Litho-MD/litho-web/blob/main/content/docs";

function DocsPageSkeleton() {
  return (
    <>
      <main
        data-layout-main=""
        className="grid [grid-area:main] justify-items-center"
      >
        <article
          id="nd-page"
          data-layout-content=""
          aria-busy="true"
          aria-label="Loading documentation page"
          className="flex min-w-0 w-full flex-col"
        >
          <div className="relative flex h-[45px] items-center justify-between gap-4 border-b border-line bg-bg/85 px-6 backdrop-blur-sm md:px-10 xl:sticky xl:top-(--fd-docs-row-1) xl:z-10">
            <div className="flex items-center gap-2">
              <span className="hud-label text-faint">DOC</span>
              <span aria-hidden="true" className="text-faint">
                /
              </span>
              <span className="animate-shimmer inline-block h-3 w-28 border border-line bg-bg-raised" />
            </div>
          </div>

          <header className="relative border-b border-line bg-bg-raised px-6 py-7 md:px-10 md:py-8">
            <div className="animate-shimmer h-9 w-64 max-w-full border border-line bg-bg" />
            <div className="animate-shimmer mt-3 h-4 w-full max-w-xl border border-line bg-bg" />
          </header>

          <div className="max-w-3xl flex-1 space-y-4 px-6 py-7 md:px-10 md:py-8">
            <div className="animate-shimmer h-4 w-full border border-line bg-bg-raised" />
            <div className="animate-shimmer h-4 w-5/6 border border-line bg-bg-raised" />
            <div className="animate-shimmer h-4 w-2/3 border border-line bg-bg-raised" />
            <div className="animate-shimmer mt-6 h-28 w-full border border-line bg-bg-raised" />
          </div>

          <SiteFooter embedded className="mt-auto" />
        </article>
      </main>

      <div
        id="nd-toc"
        aria-hidden="true"
        className="sticky top-(--fd-docs-row-1) flex h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] w-(--fd-toc-width) flex-col [grid-area:toc] max-xl:hidden xl:layout:[--fd-toc-width:268px]"
      >
        <h3
          id="toc-title"
          className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground"
        >
          On this page
        </h3>
        <div className="space-y-3">
          <div className="animate-shimmer h-3 w-28 border border-line bg-bg-raised" />
          <div className="animate-shimmer h-3 w-36 border border-line bg-bg-raised" />
          <div className="animate-shimmer h-3 w-24 border border-line bg-bg-raised" />
        </div>
      </div>
    </>
  );
}

async function DocsPageContent({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const isOpenApi = page.type === "openapi";
  const markdownUrl = getMarkdownUrl(page);
  const githubUrl =
    page.type === "docs" ? `${DOCS_REPO_BLOB_BASE}/${page.path}` : undefined;
  const sectionLabel = isOpenApi
    ? "API Reference"
    : page.slugs.length === 0
      ? "Overview"
      : page.slugs.join(" / ");

  const headerBand = (
    <>
      {/* Single 45px top bar combining section label + Markdown/AI actions, aligned across Sidebar & TOC */}
      <div className="relative flex h-[45px] items-stretch justify-between gap-4 border-b border-line bg-bg/85 backdrop-blur-sm xl:sticky xl:top-(--fd-docs-row-1) xl:z-10">
        <div className="flex min-w-0 items-center px-6 md:px-10">
          <p className="hud-label truncate text-muted">
            <span className="text-faint">{isOpenApi ? "API" : "DOC"}</span>
            <span aria-hidden="true" className="mx-2 text-faint">
              /
            </span>
            <span className="text-accent-ink">{sectionLabel}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-stretch">
          <MarkdownCopyButton
            markdownUrl={markdownUrl}
            className="docs-action-btn"
          />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={githubUrl}
            className="docs-action-btn"
          />
        </div>
      </div>

      {/* Compact title + description band */}
      <header className="relative border-b border-line bg-bg-raised px-6 py-7 md:px-10 md:py-8">
        <DocsTitle className="font-display text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-ink-strong sm:text-4xl">
          {page.data.title}
        </DocsTitle>
        {page.data.description && (
          <DocsDescription className="mt-2.5 mb-0 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {page.data.description}
          </DocsDescription>
        )}
      </header>

      <div
        role="note"
        className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-bg-sunken/70 px-6 py-2.5 md:px-10"
      >
        <span className="hud-label inline-flex items-center gap-1.5 border border-accent-ink/40 bg-accent/10 px-2 py-0.5 font-semibold text-accent-ink">
          <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
          Coming Soon
        </span>
        <p className="text-xs leading-relaxed text-muted">
          Full documentation is currently in progress. Content below is an early
          preview and may change.
        </p>
      </div>
    </>
  );

  if (page.type === "openapi") {
    return (
      <DocsPage
        className="border-r border-line"
        toc={page.data.toc}
        full={page.data.full}
        breadcrumb={{ enabled: false }}
        footer={{
          className: "docs-pagination",
          children: <SiteFooter embedded />,
        }}
      >
        {headerBand}
        <DocsBody className="px-6 py-7 md:px-10 md:py-8">
          <OpenAPIPage {...page.data.getOpenAPIPageProps()} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      breadcrumb={{ enabled: false }}
      footer={{
        className: "docs-pagination",
        children: <SiteFooter embedded />,
      }}
    >
      {headerBand}
      <DocsBody className="max-w-3xl px-6 py-7 md:px-10 md:py-8">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export default function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  return (
    <Suspense fallback={<DocsPageSkeleton />}>
      <DocsPageContent params={props.params} />
    </Suspense>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
