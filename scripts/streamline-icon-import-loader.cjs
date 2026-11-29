const path = require("node:path");

const streamlineSharpEntry = path.resolve(
  process.cwd(),
  "src/components/icons/streamline-sharp/index.ts",
);

/**
 * Fumadocs imports its icons directly from lucide-react. Redirect those
 * specifiers to the local Streamline Sharp set so every rendered icon shares
 * the same visual language, including library-owned controls such as the
 * docs sidebar trigger.
 */
module.exports = function streamlineIconImportLoader(source) {
  const from = path.dirname(this.resourcePath ?? process.cwd());
  const replacement = path
    .relative(from, streamlineSharpEntry)
    .split(path.sep)
    .join("/");
  const specifier = replacement.startsWith(".")
    ? replacement
    : `./${replacement}`;

  return source.replace(/(["'])lucide-react\1/g, JSON.stringify(specifier));
};
