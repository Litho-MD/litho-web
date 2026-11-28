import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { CSSProperties, ReactNode } from "react";
import { DocsAIAssistant } from "@/components/docs/docs-ai-assistant";
import { DocsThemeMarker } from "@/components/docs/docs-theme-marker";
import { SiteNav } from "@/components/editorial";
import { source } from "@/lib/source";
import "./docs-theme.css";

export default function DocsRootLayout({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      theme={{
        attribute: ["class", "data-theme"],
        storageKey: "litho-theme",
        defaultTheme: "system",
        enableSystem: true,
      }}
    >
      <DocsThemeMarker />
      <div className="flex min-h-screen flex-col bg-bg text-ink">
        <SiteNav active="docs" />
        <DocsLayout
          tree={source.getPageTree()}
          themeSwitch={{ enabled: false }}
          containerProps={{
            style: {
              "--fd-banner-height": "49px",
            } as CSSProperties,
          }}
          nav={{
            url: "/docs",
            title: (
              <span className="hud-label text-ink-strong">
                DOCS // INDEX
              </span>
            ),
          }}
          sidebar={{
            footer: (
              <div className="flex w-full items-center justify-between">
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-label text-faint transition-colors hover:text-ink"
                >
                  llms.txt
                </a>
                <a
                  href="/llms-full.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-label text-faint transition-colors hover:text-ink"
                >
                  llms-full.txt
                </a>
              </div>
            ),
          }}
        >
          {children}
        </DocsLayout>
        <DocsAIAssistant />
      </div>
    </RootProvider>
  );
}
