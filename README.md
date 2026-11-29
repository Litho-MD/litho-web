# litho-web

Unified Next.js 16 web application for **Litho** serving five domains from one Vercel project via hostname routing (`src/proxy.ts`):

| Domain | Internal Route | Role |
| :--- | :--- | :--- |
| `lithomd.tech` | `/` | Home & overview |
| `docs.lithomd.tech` | `/docs` | Documentation |
| `editor.lithomd.tech` | `/editor` | Web editor & XMP source extractor |
| `download.lithomd.tech` | `/download` | Desktop download (coming soon) |
| `marketplace.lithomd.tech` | `/marketplace` | Template catalog |

## Development

```bash
pnpm install
pnpm dev
```

Visit `http://localhost:3000` (path links `/docs`, `/editor`, `/download`, `/marketplace` work automatically), or test subdomain routing locally via `http://docs.localhost:3000`, `http://editor.localhost:3000`, `http://download.localhost:3000`, and `http://marketplace.localhost:3000`.

## Vercel Deployment

1. Import `Litho-MD/litho-web` as a single Vercel project (default Next.js + `pnpm` settings).
2. Add all five domains in **Settings → Domains**:
   - `lithomd.tech` (and `www.lithomd.tech`, redirected 308 → apex)
   - `docs.lithomd.tech`
   - `editor.lithomd.tech`
   - `download.lithomd.tech`
   - `marketplace.lithomd.tech`
3. Optional env var: `NEXT_PUBLIC_ROOT_DOMAIN=lithomd.tech` (default).

## Credits

Icons by Streamline, CC BY 4.0 ([Streamline Sharp via shadcn.io](https://www.shadcn.io/icons/streamline-sharp)).
Icon components live in `src/components/icons/streamline-sharp/` and need no runtime icon package.
