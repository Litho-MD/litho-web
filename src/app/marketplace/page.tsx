import type { Metadata } from "next";
import { ComingSoonView, ReusableAsteriskIcon } from "@/components/editorial";

export const metadata: Metadata = {
  title: "Marketplace · Coming Soon",
  description:
    "The Litho Template Marketplace for vetted declarative LaTeX templates is coming soon.",
};

export default function MarketplacePage() {
  return (
    <ComingSoonView
      site="marketplace"
      domain="marketplace.lithomd.tech"
      title="Marketplace coming soon."
      description="The web catalog for discovering and installing vetted declarative LaTeX templates directly in Litho is currently under construction."
      icon={<ReusableAsteriskIcon className="h-16 w-16" />}
    />
  );
}
