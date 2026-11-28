import { loader, type InferPageType } from "fumadocs-core/source";
import { llms } from "fumadocs-core/source/llms";
import { docs } from "fumadocs-mdx:collections/server";
import { openapi } from "@/lib/openapi";

export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    openapi: await openapi.staticSource({
      baseDir: "api-reference",
    }),
  },
  {
    baseUrl: "/docs",
    plugins: [openapi.loaderPlugin()],
  },
);

export type DocsPageItem = InferPageType<typeof source>;

export function getMarkdownUrl(page: DocsPageItem): string {
  const segments = page.slugs.length > 0 ? page.slugs : ["index"];
  return `/llms.mdx/docs/${segments.join("/")}`;
}

export async function getPageMarkdown(page: DocsPageItem): Promise<string> {
  if (page.type === "openapi") {
    const props = page.data.getOpenAPIPageProps();
    const { bundled } = page.data.getSchema();
    const lines: string[] = [
      `# ${page.data.title ?? "API Reference"}`,
      "",
      `URL: ${page.url}`,
    ];

    if (page.data.description) {
      lines.push("", page.data.description);
    }

    for (const op of props.operations ?? []) {
      const pathItem = bundled.paths?.[op.path] as
        | Record<string, unknown>
        | undefined;
      const operation = pathItem?.[op.method];
      lines.push(
        "",
        `## \`${op.method.toUpperCase()} ${op.path}\``,
        "",
        "```json",
        JSON.stringify(operation ?? { path: op.path, method: op.method }, null, 2),
        "```",
      );
    }

    return lines.join("\n");
  }

  const processed = await page.data.getText("processed");
  const header = [
    `# ${page.data.title}`,
    "",
    `URL: ${page.url}`,
    page.data.description ? `\n${page.data.description}` : "",
  ]
    .filter((line, idx) => idx < 3 || line.length > 0)
    .join("\n");

  return `${header}\n\n${processed}`;
}

export const docsLlms = llms(source, {
  renderPage: getPageMarkdown,
});
