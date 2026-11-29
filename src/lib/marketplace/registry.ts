import { cacheLife } from "next/cache";
import { REGISTRY_RAW_URL } from "@/config/apps";
import {
  categoryAppClass,
  DEFAULT_CATEGORIES,
  DEFAULT_TAGS,
  type MarketplaceCatalog,
  type MarketplaceTemplate,
  type RegistryDocument,
  type RegistryTemplate,
} from "./types";

function isRegistryDocument(value: unknown): value is RegistryDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as Partial<RegistryDocument>;
  return (
    doc.schemaVersion === 1 &&
    Array.isArray(doc.categories) &&
    Array.isArray(doc.tags) &&
    Array.isArray(doc.templates)
  );
}

function sanitizePreviewImages(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const urls = value.filter(
    (url): url is string => typeof url === "string" && url.startsWith("https://"),
  );
  return Array.from(new Set(urls));
}

function hydrateTemplate(raw: RegistryTemplate): MarketplaceTemplate {
  return {
    ...raw,
    previewImages: sanitizePreviewImages(raw.previewImages),
    source: raw.owner.toLowerCase() === "litho-md" ? "official" : "community",
    appClass: categoryAppClass(raw.category),
  };
}

export async function getMarketplaceCatalog(): Promise<MarketplaceCatalog> {
  "use cache";

  let remote: RegistryDocument | null = null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(REGISTRY_RAW_URL, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });
    if (response.ok) {
      const parsed: unknown = await response.json();
      if (isRegistryDocument(parsed)) {
        remote = parsed;
      }
    }
  } catch {
    // Return empty catalog gracefully if registry is unreachable.
  } finally {
    clearTimeout(timeout);
  }

  // Don't pin an empty fallback catalog for minutes after a transient fetch failure.
  if (remote) {
    cacheLife("minutes");
  } else {
    cacheLife("seconds");
  }

  const templates = (remote?.templates ?? [])
    .map(hydrateTemplate)
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));

  const categories = remote?.categories.length
    ? remote.categories
    : [...DEFAULT_CATEGORIES];

  const tags = remote?.tags.length ? remote.tags : [...DEFAULT_TAGS];

  const communityCount = templates.filter(
    (t) => t.source === "community",
  ).length;
  const officialCount = templates.filter((t) => t.source === "official").length;

  return {
    schemaVersion: remote?.schemaVersion ?? 1,
    updatedAt: remote?.updatedAt ?? new Date(0).toISOString(),
    categories,
    tags,
    templates,
    communityCount,
    officialCount,
    fetchedFromRegistry: remote !== null,
  };
}

export async function getTemplateById(
  id: string,
): Promise<{
  template: MarketplaceTemplate | null;
  catalog: MarketplaceCatalog;
}> {
  const catalog = await getMarketplaceCatalog();
  const decoded = decodeURIComponent(id).toLowerCase();
  const template =
    catalog.templates.find((item) => item.id.toLowerCase() === decoded) ?? null;

  return { template, catalog };
}
