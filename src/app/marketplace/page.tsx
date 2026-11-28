import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter, SiteNav } from "@/components/editorial";
import { MarketplaceBrowser } from "@/components/marketplace";
import { getMarketplaceCatalog } from "@/lib/marketplace/registry";

export const metadata: Metadata = {
  title: "Template Marketplace",
  description:
    "Browse vetted declarative LaTeX templates for Litho. Inspect schemas, Tier-3 shortcodes, and exact-commit security scans.",
};

function MarketplaceFallback() {
  return (
    <div className="mx-auto max-w-[1280px] flex-1 border-x border-line px-6 py-16 md:px-10">
      <p className="hud-label text-faint">Loading template registry…</p>
    </div>
  );
}

export default async function MarketplacePage() {
  const catalog = await getMarketplaceCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteNav active="marketplace" />
      <Suspense fallback={<MarketplaceFallback />}>
        <MarketplaceBrowser catalog={catalog} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
