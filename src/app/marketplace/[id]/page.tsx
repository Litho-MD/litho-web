import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteNav } from "@/components/editorial";
import { TemplateDetailView } from "@/components/marketplace";
import { getTemplateById } from "@/lib/marketplace/registry";

export const instant = false;

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const { template } = await getTemplateById(id);
  if (!template) {
    return { title: "Template Not Found · Marketplace" };
  }

  return {
    title: `${template.name} · Marketplace`,
    description: template.description,
  };
}

async function TemplateDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { template, catalog } = await getTemplateById(id);
  if (!template) notFound();

  const related = catalog.templates
    .filter((item) => item.id !== template.id)
    .slice(0, 4);

  return <TemplateDetailView template={template} related={related} />;
}

export default function TemplateDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteNav active="marketplace" />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] flex-1 border-x border-line px-6 py-16 md:px-10">
            <p className="hud-label text-faint">Loading template…</p>
          </div>
        }
      >
        <TemplateDetailContent params={props.params} />
      </Suspense>
    </div>
  );
}
