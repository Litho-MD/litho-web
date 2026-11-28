import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  PageBreadcrumb,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenAPIPage } from "@/components/docs/api-page";
import { getMarkdownUrl, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

const DOCS_REPO_BLOB_BASE =
  "https://github.com/Litho-MD/litho-web/blob/main/content/docs";

export const instant = false;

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
      {/* Full-span eyebrow bar mirroring ChoreoSection, welded to Sidebar & TOC vertical rails */}
      <div className="relative flex min-h-11 flex-wrap items-center justify-between gap-4 border-b border-line bg-bg/75 px-6 py-2.5 backdrop-blur-sm md:px-10">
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
        <div className="flex min-w-0 items-center gap-3">
          <p className="hud-label text-muted">
            <span className="text-faint">{isOpenApi ? "API" : "DOC"}</span>
            <span aria-hidden="true" className="mx-2 text-faint">
              /
            </span>
            <span className="text-accent-ink">{sectionLabel}</span>
          </p>
        </div>
        <PageBreadcrumb className="hud-label text-faint" />
      </div>

      {/* Full-span page header band with segmented bottom action bar */}
      <header className="relative border-b border-line bg-bg-raised">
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

        <div className="px-6 py-8 md:px-10 md:py-10">
          <DocsTitle className="font-display text-3xl font-medium leading-[1.04] tracking-[-0.03em] text-ink-strong sm:text-4xl">
            {page.data.title}
          </DocsTitle>
          {page.data.description && (
            <DocsDescription className="mt-3 mb-0 max-w-2xl text-base leading-relaxed text-muted">
              {page.data.description}
            </DocsDescription>
          )}
        </div>

        <div className="relative flex flex-wrap items-stretch border-t border-line bg-bg">
          <span
            aria-hidden="true"
            className="docs-tick-left tick z-20 hidden -top-[6px] -left-[6px] md:block"
          />
          {hasRightRail && (
            <span
              aria-hidden="true"
              className="tick z-20 hidden -top-[6px] -right-[6px] xl:block"
            />
          )}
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
      </header>
    </>
  );

  if (page.type === "openapi") {
    return (
      <DocsPage
        toc={page.data.toc}
        full={page.data.full}
        breadcrumb={{ enabled: false }}
        footer={{ className: "docs-pagination" }}
      >
        {headerBand}
        <DocsBody className="px-6 py-8 md:px-10 md:py-10">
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
      footer={{ className: "docs-pagination" }}
    >
      {headerBand}
      <DocsBody className="max-w-4xl px-6 py-8 md:px-10 md:py-10">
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
