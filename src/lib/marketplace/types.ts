export interface TemplateVerification {
  status: "verified";
  commit: string;
  scannedAt: string;
  baselineVersion: number;
  outcome: "passed" | "review-required";
  evidenceSha256: string;
  approvedBy: string;
  approvedAt: string;
}

export interface RegistryTemplate {
  id: string;
  name: string;
  version: string;
  description: string;
  category: string;
  tags: string[];
  repo: string;
  repoUrl: string;
  owner: string;
  defaultBranch: string;
  commit: string;
  entrypoint: "template/main.tex" | "main.tex";
  schemaPath: string | null;
  /** Ordered preview frames, starting with page 1. */
  previewImages: string[];
  license: string;
  stars: number;
  archived: boolean;
  packages: string[];
  fields: string[];
  shortcodes: string[];
  addedAt: string;
  updatedAt: string;
  submissionIssue: number;
  verification: TemplateVerification;
}

export interface RegistryDocument {
  $schema?: string;
  schemaVersion: number;
  updatedAt: string;
  categories: string[];
  tags: string[];
  retiredTemplateIds: string[];
  templates: RegistryTemplate[];
}

export interface TemplateFieldSpec {
  name: string;
  required?: boolean;
  defaultValue?: string;
  type?: string;
  description?: string;
}

export interface TemplateShortcodeSpec {
  name: string;
  kind?: "block" | "inline";
  params?: string[];
  description?: string;
}

export type TemplateSource = "official" | "community";

export interface MarketplaceTemplate extends RegistryTemplate {
  source: TemplateSource;
  appClass: string;
  fieldSpecs?: TemplateFieldSpec[];
  shortcodeSpecs?: TemplateShortcodeSpec[];
  sampleMarkdown?: string;
}

/**
 * Ordered preview frames from the registry, starting with page 1.
 */
export function getPreviewFrames(template: MarketplaceTemplate): string[] {
  return template.previewImages;
}

export interface MarketplaceCatalog {
  schemaVersion: number;
  updatedAt: string;
  categories: string[];
  tags: string[];
  templates: MarketplaceTemplate[];
  communityCount: number;
  officialCount: number;
  fetchedFromRegistry: boolean;
}

export const DEFAULT_CATEGORIES: readonly string[] = [
  "Academic & Thesis",
  "Assignment & Lab",
  "Book & Guide",
  "Notes & Study",
  "Paper & Journal",
  "Presentation",
  "Report & Proposal",
  "Resume & CV",
  "Other",
] as const;

export const DEFAULT_TAGS: readonly string[] = [
  "academic",
  "assignment",
  "book",
  "cheat-sheet",
  "corporate",
  "cv",
  "documentation",
  "education",
  "lab-report",
  "notes",
  "paper",
  "proposal",
  "report",
  "science",
  "slides",
  "thesis",
] as const;

export function categoryToSlug(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugToCategory(
  slug: string | null | undefined,
  categories: readonly string[],
): string {
  if (!slug || slug === "all") return "all";
  const normalized = categoryToSlug(slug);
  const match = categories.find(
    (cat) =>
      cat.toLowerCase() === slug.trim().toLowerCase() ||
      categoryToSlug(cat) === normalized,
  );
  return match ?? "all";
}

export function categoryAppClass(category: string): string {
  switch (categoryToSlug(category)) {
    case "academic-thesis":
      return "app-thesis";
    case "assignment-lab":
      return "app-assignment";
    case "notes-study":
      return "app-notes";
    case "book-guide":
      return "app-physics";
    case "paper-journal":
      return "app-registry";
    case "presentation":
      return "app-marketplace";
    case "report-proposal":
      return "app-cli";
    case "resume-cv":
      return "app-docs";
    default:
      return "app-mcp";
  }
}

export function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

export function getTemplateCliCommand(template: MarketplaceTemplate): string {
  return `litho init --template ${template.id}`;
}

export function getTemplateFrontmatter(template: MarketplaceTemplate): string {
  if (template.sampleMarkdown) {
    return template.sampleMarkdown;
  }

  const requiredFields =
    template.fieldSpecs?.filter((f) => f.required).map((f) => f.name) ??
    template.fields.slice(0, 3);

  const lines = ["---", `template: ${template.id}`];
  for (const field of requiredFields) {
    if (field === "authors" || field === "submitted_by") {
      lines.push(`${field}:`, '  - name: "Ada Lovelace"');
    } else if (field === "title") {
      lines.push(`title: "Untitled ${template.name}"`);
    } else {
      lines.push(`${field}: "Your ${field.replace(/_/g, " ")}"`);
    }
  }
  lines.push("---", "", "# Introduction", "", "Write plain 3-tier Litho Markdown here.");
  return lines.join("\n");
}

export function getTemplateGitCommand(template: MarketplaceTemplate): string {
  return `git clone ${template.repoUrl}.git ${template.id} && cd ${template.id} && git checkout ${template.commit}`;
}

export interface ParsedSearchQuery {
  freeText: string[];
  tags: string[];
  owners: string[];
  packages: string[];
  shortcodes: string[];
  categories: string[];
}

export function parseSearchQuery(raw: string): ParsedSearchQuery {
  const result: ParsedSearchQuery = {
    freeText: [],
    tags: [],
    owners: [],
    packages: [],
    shortcodes: [],
    categories: [],
  };

  const tokens = raw.trim().split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower.startsWith("@") && lower.length > 1) {
      result.owners.push(lower.slice(1));
    } else if (lower.startsWith("tag:") && lower.length > 4) {
      result.tags.push(lower.slice(4));
    } else if (lower.startsWith("pkg:") && lower.length > 4) {
      result.packages.push(lower.slice(4));
    } else if (lower.startsWith("sc:") && lower.length > 3) {
      result.shortcodes.push(lower.slice(3));
    } else if (lower.startsWith("cat:") && lower.length > 4) {
      result.categories.push(lower.slice(4));
    } else {
      result.freeText.push(lower);
    }
  }

  return result;
}

export function matchesTemplateSearch(
  template: MarketplaceTemplate,
  parsed: ParsedSearchQuery,
): boolean {
  for (const owner of parsed.owners) {
    if (!template.owner.toLowerCase().includes(owner)) return false;
  }
  for (const tag of parsed.tags) {
    if (!template.tags.some((t) => t.toLowerCase().includes(tag))) return false;
  }
  for (const pkg of parsed.packages) {
    if (!template.packages.some((p) => p.toLowerCase().includes(pkg))) {
      return false;
    }
  }
  for (const sc of parsed.shortcodes) {
    if (!template.shortcodes.some((s) => s.toLowerCase().includes(sc))) {
      return false;
    }
  }
  for (const cat of parsed.categories) {
    const catHaystack = `${template.category} ${categoryToSlug(template.category)}`.toLowerCase();
    if (!catHaystack.includes(cat)) return false;
  }

  if (parsed.freeText.length > 0) {
    const haystack = [
      template.id,
      template.name,
      template.description,
      template.category,
      template.owner,
      template.repo,
      ...template.tags,
      ...template.packages,
      ...template.fields,
      ...template.shortcodes,
    ]
      .join(" ")
      .toLowerCase();

    for (const term of parsed.freeText) {
      if (!haystack.includes(term)) return false;
    }
  }

  return true;
}
