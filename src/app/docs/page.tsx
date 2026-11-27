import type { Metadata } from "next";
import { ComingSoonView, ThreeTierFlowIcon } from "@/components/editorial";
import { CORE_REPO_URL } from "@/config/apps";

export const metadata: Metadata = {
  title: "Docs · Coming Soon",
  description:
    "Documentation for the 3-tier Litho Markdown dialect, template schemas, and XMP recovery is coming soon.",
};

export default function DocsPage() {
  return (
    <ComingSoonView
      site="docs"
      domain="docs.lithomd.tech"
      title="Docs coming soon."
      description="Guides for the 3-tier Markdown dialect, template manifest & schema specs, and ISO 16684-1 XMP recovery are currently in progress."
      icon={<ThreeTierFlowIcon className="h-auto max-h-16 w-full" />}
      secondaryAction={{
        label: "View Litho Core on GitHub",
        href: CORE_REPO_URL,
        external: true,
      }}
    />
  );
}
