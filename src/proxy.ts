import { isMarkdownPreferred } from "fumadocs-core/negotiation";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ROOT_DOMAIN, SUBDOMAIN_TO_PATH } from "@/lib/sites";

function extractSubdomain(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const hostname = hostHeader.split(":")[0].toLowerCase();

  if (hostname === ROOT_DOMAIN || hostname === "localhost") {
    return null;
  }
  if (hostname.endsWith(`.${ROOT_DOMAIN}`)) {
    return hostname.slice(0, -(ROOT_DOMAIN.length + 1));
  }
  if (hostname.endsWith(".localhost")) {
    return hostname.slice(0, -".localhost".length);
  }
  return null;
}

function toDocsMarkdownPath(docsPathname: string): string {
  const stripped = docsPathname
    .replace(/^\/docs(?=\/|$)/, "")
    .replace(/\.(mdx|md)$/i, "")
    .replace(/^\/+|\/+$/g, "");
  return stripped ? `/llms.mdx/docs/${stripped}` : "/llms.mdx/docs/index";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const subdomain = extractSubdomain(request.headers.get("host"));

  if (subdomain === "www") {
    return NextResponse.redirect(
      new URL(`https://${ROOT_DOMAIN}${pathname}${search}`),
      308,
    );
  }

  // Serve raw Markdown for docs pages when `.md`/`.mdx` suffix or `Accept: text/markdown` is used.
  const isDocsSubdomain = subdomain === "docs";
  const isDocsPath = pathname === "/docs" || pathname.startsWith("/docs/");
  const isMarkdownSuffix = /\.(mdx|md)$/i.test(pathname);
  if ((isDocsSubdomain || isDocsPath) && (isMarkdownSuffix || isMarkdownPreferred(request))) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = toDocsMarkdownPath(pathname);
    return NextResponse.rewrite(rewriteUrl);
  }

  if (!subdomain) {
    return NextResponse.next();
  }

  const basePath = SUBDOMAIN_TO_PATH[subdomain];
  if (!basePath) {
    return NextResponse.next();
  }

  // Already prefixed (e.g. direct navigation to /docs on docs.lithomd.tech)
  if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = pathname === "/" ? basePath : `${basePath}${pathname}`;
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    "/((?!api|llms\\.mdx|schemas|_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt|xml|json)$).*)",
  ],
};
