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

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const subdomain = extractSubdomain(request.headers.get("host"));

  if (!subdomain) {
    return NextResponse.next();
  }

  if (subdomain === "www") {
    return NextResponse.redirect(
      new URL(`https://${ROOT_DOMAIN}${pathname}${search}`),
      308,
    );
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
    "/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt|xml)$).*)",
  ],
};
