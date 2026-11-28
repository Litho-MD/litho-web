<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Layout Rules

### Sidebar Page Footer Placement

- In any app or page layout that includes a persistent sidebar (left navigation sidebar, right metadata/TOC rail, or split workspace sidebar — such as `/docs` or `/marketplace/[id]`), **render the footer inside the main content column** (below the page body / pagination), **not** as a full-width block underneath the sidebar shell.
- Keep sidebars extending cleanly to the full height of the shell alongside the content column.
- Pass `embedded` (`<SiteFooter embedded />`) when rendering `SiteFooter` inside a content column so it uses container-aware column wrapping without redundant outer borders.
