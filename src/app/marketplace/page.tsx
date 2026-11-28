import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter, SiteNav } from "@/components/editorial";
import { MarketplaceBrowser } from "@/components/marketplace";
import { PageLoading } from "@/components/ui";
import { getMarketplaceCatalog } from "@/lib/marketplace/registry";

export const metadata: Metadata = {
  title: "Template Marketplace",
  description:
    "Browse vetted declarative LaTeX templates for Litho. Inspect schemas, Tier-3 shortcodes, and exact-commit security scans.",
};

export default async function MarketplacePage() {
  const catalog = await getMarketplaceCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteNav active="marketplace" />
      <Suspense fallback={<PageLoading label="Loading template registry…" />}>
        <MarketplaceBrowser catalog={catalog} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
