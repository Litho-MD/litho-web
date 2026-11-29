import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import path from "node:path";

const withMDX = createMDX();

const streamlineIconLoader = path.resolve(
  process.cwd(),
  "scripts/streamline-icon-import-loader.cjs",
);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      // Fumadocs renders several icons itself (sidebar trigger, callouts,
      // pagination, OpenAPI playground, etc.). Rewrite its internal Lucide
      // imports to the local Streamline Sharp barrel.
      "*": {
        condition: {
          all: [
            {
              path: /node_modules[\\/].*fumadocs-(ui|openapi|core)[\\/].*\.m?js$/,
            },
            { content: /lucide-react/ },
          ],
        },
        loaders: [streamlineIconLoader],
      },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withMDX(nextConfig);
