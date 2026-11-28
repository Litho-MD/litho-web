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
import { OpenAPIPage } from "@/components/docs/api-page";
import { SiteFooter } from "@/components/editorial";
import { getMarkdownUrl, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

const DOCS_REPO_BLOB_BASE =
  "https://github.com/Litho-MD/litho-web/blob/main/content/docs";

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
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
  const hasRightRail = !page.data.full;

  const headerBand = (
    <>
      {/* Single 44px top bar combining section label + Markdown/AI actions, aligned with TOC */}
      <div className="relative flex min-h-11 items-stretch justify-between gap-4 border-b border-line bg-bg/80 backdrop-blur-sm">
        <span
          aria-hidden="true"
          className="docs-tick-left tick tick-half z-20 hidden -top-[5px] -left-[6px] md:block"
        />
        {hasRightRail && (
          <span
            aria-hidden="true"
            className="tick tick-half z-20 hidden -top-[5px] -right-[6px] xl:block"
          />
        )}
        <span
          aria-hidden="true"
          className="docs-tick-left tick z-20 hidden -bottom-[6px] -left-[6px] md:block"
        />
        {hasRightRail && (
          <span
            aria-hidden="true"
            className="tick z-20 hidden -bottom-[6px] -right-[6px] xl:block"
          />
        )}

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
        <span
          aria-hidden="true"
          className="docs-tick-left tick z-20 hidden -bottom-[6px] -left-[6px] md:block"
        />
        {hasRightRail && (
          <span
            aria-hidden="true"
            className="tick z-20 hidden -bottom-[6px] -right-[6px] xl:block"
          />
        )}

        <DocsTitle className="font-display text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-ink-strong sm:text-4xl">
          {page.data.title}
        </DocsTitle>
        {page.data.description && (
          <DocsDescription className="mt-2.5 mb-0 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {page.data.description}
          </DocsDescription>
        )}
      </header>
    </>
  );

  if (page.type === "openapi") {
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
