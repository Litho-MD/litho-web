export const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const respond = (svg: string) =>
  new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });

export const getParam = (
  request: Request,
  name: string,
  max: number,
  fallback = "",
) => escapeXml((new URL(request.url).searchParams.get(name) ?? fallback).slice(0, max));

export const svgTheme = (request: Request) => {
  const dark = new URL(request.url).searchParams.get("theme") === "dark";

  return dark
    ? {
        bg: "#101014",
        ink: "#f2f1ee",
        muted: "#9c9c9e",
        line: "#303034",
        accent: "#ee5b3b",
      }
    : {
        bg: "#faf9f7",
        ink: "#101014",
        muted: "#66666a",
        line: "#d5d4d0",
        accent: "#e04f33",
      };
};

export const SVG_FONTS = {
  mono: "ui-monospace, Menlo, Consolas, monospace",
  serif: "'Instrument Serif', Georgia, serif",
} as const;
