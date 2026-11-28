import { notFound } from "next/navigation";
import { getPageMarkdown, source } from "@/lib/source";

function normalizeSlug(slug?: string[]): string[] | undefined {
  if (!slug || slug.length === 0) return undefined;
  const cleaned = [...slug];
  const last = cleaned[cleaned.length - 1];
  if (last) {
    cleaned[cleaned.length - 1] = last.replace(/\.(mdx|md)$/i, "");
  }
  if (cleaned.length === 1 && cleaned[0] === "index") {
    return undefined;
  }
  return cleaned;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await context.params;
  const page = source.getPage(normalizeSlug(slug));
  if (!page) notFound();

  return new Response(await getPageMarkdown(page), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
