import type { Metadata } from "next";
import { AccordionWaveIcon, ComingSoonView } from "@/components/editorial";
import { CORE_REPO_URL } from "@/config/apps";

export const metadata: Metadata = {
  title: "Editor · Coming Soon",
  description:
    "The live split-pane Litho Markdown & LaTeX PDF studio is coming soon.",
};

export default function EditorPage() {
  return (
    <ComingSoonView
      site="editor"
      domain="editor.lithomd.tech"
      title="Editor coming soon."
      description="The browser-based split Markdown studio with live LaTeX compilation and instant XMP PDF extraction is currently under construction."
      icon={<AccordionWaveIcon className="h-auto max-h-14 w-full" />}
      secondaryAction={{
        label: "Use Litho Core CLI",
        href: CORE_REPO_URL,
        external: true,
      }}
    />
  );
}
