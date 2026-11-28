import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { docsLlms, getPageMarkdown, source } from "@/lib/source";

const DEFAULT_MODEL = "gemini-3.5-flash";
const INLINE_DOCS_CHAR_LIMIT = 60_000;
const MAX_MESSAGES = 30;

function sanitizeCurrentPage(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.length > 200) return null;
  return trimmed;
}

function buildBaseInstructions(currentPage: string | null): string {
  return [
    "You are the documentation assistant for Litho — a template-driven Markdown-to-LaTeX publishing system with 3-tier Markdown, declarative LaTeX templates, sandboxed compilation, and lossless ISO 16684-1 XMP source recovery.",
    "",
    "Rules:",
    "- Ground every answer about Litho's CLI, syntax, templates, registry, editor, and HTTP API in the documentation context below.",
    "- If a detail is not covered in the Litho documentation, say so directly instead of inventing flags, endpoints, or schema fields.",
    "- Keep answers concise, direct, and technically precise. Prefer short fenced code blocks and bullet lists over long prose.",
    "- When referencing a documentation page, link to it with a relative Markdown link (for example `[Quickstart](/docs/quickstart)`).",
    currentPage
      ? `- The reader is currently viewing \`${currentPage}\`. Prioritize context relevant to that page when their question is ambiguous.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function createDocsTools() {
  return {
    searchDocs: tool({
      description:
        "Search Litho documentation pages and OpenAPI reference entries by keyword.",
      inputSchema: z.object({
        query: z
          .string()
          .min(1)
          .max(200)
          .describe("Keywords to look up across the Litho documentation."),
      }),
      execute: async ({ query }) => {
        const terms = query
          .toLowerCase()
          .split(/\s+/)
          .filter((term) => term.length > 1);
        const pages = source.getPages();

        const scored = await Promise.all(
          pages.map(async (page) => {
            const title = (page.data.title ?? "").toLowerCase();
            const description = (page.data.description ?? "").toLowerCase();
            const markdown = (await getPageMarkdown(page)).toLowerCase();

            let score = 0;
            for (const term of terms) {
              if (title.includes(term)) score += 6;
              if (description.includes(term)) score += 3;
              if (markdown.includes(term)) score += 1;
            }

            return {
              url: page.url,
              title: page.data.title ?? page.url,
              description: page.data.description ?? "",
              score,
            };
          }),
        );

        const matches = scored
          .filter((item) => item.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map(({ url, title, description }) => ({ url, title, description }));

        return { matches };
      },
    }),
    readDocsPage: tool({
      description:
        "Read the full Markdown content of a specific Litho documentation page by URL (e.g. /docs/quickstart).",
      inputSchema: z.object({
        url: z
          .string()
          .min(1)
          .max(200)
          .describe("Documentation page URL starting with /docs."),
      }),
      execute: async ({ url }) => {
        const normalized = url.replace(/\/+$/, "") || "/docs";
        const page = source
          .getPages()
          .find((candidate) => candidate.url.replace(/\/+$/, "") === normalized);

        if (!page) {
          return { found: false, error: `No documentation page found at ${url}.` };
        }

        const content = await getPageMarkdown(page);
        return {
          found: true,
          url: page.url,
          title: page.data.title ?? page.url,
          content: content.slice(0, 24_000),
        };
      },
    }),
  };
}

export async function POST(request: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    return Response.json(
      {
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY is not set. Add your Gemini API key to litho-web/.env.local and restart the server.",
      },
      { status: 503 },
    );
  }

  let body: { messages?: UIMessage[]; currentPage?: unknown };
  try {
    body = (await request.json()) as {
      messages?: UIMessage[];
      currentPage?: unknown;
    };
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json(
      { error: "Request must include a non-empty messages array." },
      { status: 400 },
    );
  }

  const recentMessages = body.messages.slice(-MAX_MESSAGES);
  const currentPage = sanitizeCurrentPage(body.currentPage);
  const modelId = process.env.LITHO_DOCS_AI_MODEL?.trim() || DEFAULT_MODEL;

  const fullDocs = await docsLlms.full();
  const baseInstructions = buildBaseInstructions(currentPage);
  const useInlineDocs = fullDocs.length <= INLINE_DOCS_CHAR_LIMIT;

  const system = useInlineDocs
    ? `${baseInstructions}\n\n<litho_documentation>\n${fullDocs}\n</litho_documentation>`
    : `${baseInstructions}\n\nUse the \`searchDocs\` and \`readDocsPage\` tools to inspect relevant pages before answering.\n\n<litho_docs_index>\n${docsLlms.index()}\n</litho_docs_index>`;

  try {
    const modelMessages = await convertToModelMessages(recentMessages);

    const result = streamText({
      model: google(modelId),
      system,
      messages: modelMessages,
      ...(useInlineDocs
        ? {}
        : {
            tools: createDocsTools(),
            stopWhen: stepCountIs(5),
          }),
      abortSignal: request.signal,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate a response from Gemini.";
    return Response.json({ error: message }, { status: 500 });
  }
}
