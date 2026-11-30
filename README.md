<p align="center">
  <img src="https://lithomd.tech/api/svg/banner.svg?title=litho-web&amp;tagline=Docs%20%C2%B7%20Editor%20%C2%B7%20Downloads%20%C2%B7%20Marketplace&amp;kicker=WEB&amp;theme=dark" alt="litho-web — Docs, Editor, Downloads, and Marketplace">
</p>

<p align="center">
  <a href="https://lithomd.tech"><img src="https://lithomd.tech/api/svg/button.svg?label=Website&amp;num=01&amp;theme=dark" alt="Litho Website"></a>
  <a href="https://docs.lithomd.tech"><img src="https://lithomd.tech/api/svg/button.svg?label=Docs&amp;num=02&amp;theme=dark" alt="Litho Docs"></a>
  <a href="https://editor.lithomd.tech"><img src="https://lithomd.tech/api/svg/button.svg?label=Editor&amp;num=03&amp;theme=dark" alt="Litho Editor"></a>
  <a href="https://download.lithomd.tech"><img src="https://lithomd.tech/api/svg/button.svg?label=Download&amp;num=04&amp;theme=dark" alt="Litho Download"></a>
  <a href="https://marketplace.lithomd.tech"><img src="https://lithomd.tech/api/svg/button.svg?label=Marketplace&amp;num=05&amp;theme=dark" alt="Litho Marketplace"></a>
</p>

Unified Next.js 16 web application for **Litho** serving five domains from one Vercel project via hostname routing (`src/proxy.ts`):

| Domain                     | Internal Route | Role                              |
| :------------------------- | :------------- | :-------------------------------- |
| `lithomd.tech`             | `/`            | Home & overview                   |
| `docs.lithomd.tech`        | `/docs`        | Documentation                     |
| `editor.lithomd.tech`      | `/editor`      | Web editor & XMP source extractor |
| `download.lithomd.tech`    | `/download`    | Desktop download                  |
| `marketplace.lithomd.tech` | `/marketplace` | Template catalog                  |

## Screenshot

![Screenshot 1](https://github.com/litho-md/litho-web/blob/main/screenshorts/screenshot_1.png?raw=true)

## Development

```bash
pnpm install
pnpm dev
```

Visit `http://localhost:3000` (path links `/docs`, `/editor`, `/download`, `/marketplace` work automatically), or test subdomain routing locally via `http://docs.localhost:3000`, `http://editor.localhost:3000`, `http://download.localhost:3000`, and `http://marketplace.localhost:3000`.

## Vercel Deployment

1. Import `litho-md/litho-web` as a single Vercel project (default Next.js + `pnpm` settings).
2. Add all five domains in **Settings → Domains**:
   - `lithomd.tech` (and `www.lithomd.tech`, redirected 308 → apex)
   - `docs.lithomd.tech`
   - `editor.lithomd.tech`
   - `download.lithomd.tech`
   - `marketplace.lithomd.tech`
3. Optional env var: `NEXT_PUBLIC_ROOT_DOMAIN=lithomd.tech` (default).

## Credits

Icons: [Streamline Sharp](https://www.shadcn.io/icons/streamline-sharp), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Design inspiration: [Artcraft](https://getartcraft.com).
