import { docsLlms } from "@/lib/source";

export async function GET() {
  return new Response(await docsLlms.full(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
