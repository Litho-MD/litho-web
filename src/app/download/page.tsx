import type { Metadata } from "next";
import { ComingSoonView, StarburstIcon } from "@/components/editorial";
import { CORE_REPO_URL } from "@/config/apps";

export const metadata: Metadata = {
  title: "Download · Coming Soon",
  description:
    "Native Litho desktop builds for macOS, Windows, and Linux are coming soon.",
};

export default function DownloadPage() {
  return (
    <ComingSoonView
      site="download"
      domain="download.lithomd.tech"
      title="Download coming soon."
      description="Native desktop builds for macOS, Windows, and Linux are being prepared. Until then, the Litho Core CLI gives you the full compiler and XMP workflow from the terminal."
      icon={<StarburstIcon className="h-auto max-h-14 w-full" />}
      secondaryAction={{
        label: "Use Litho Core CLI",
        href: CORE_REPO_URL,
        external: true,
      }}
    />
  );
}
