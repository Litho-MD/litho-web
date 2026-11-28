import { docsLlms } from "@/lib/source";

export async function GET() {
  return new Response(docsLlms.index(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
