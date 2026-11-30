import { escapeXml, respond, SVG_FONTS, svgTheme } from "../shared";

// Shrinks text as it gets longer. This is an estimate, not a measurement.
const fit = (text: string, max: number, budget: number) =>
  Math.min(max, Math.floor(budget / Math.max(Array.from(text).length, 1)));

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const read = (name: string, max: number) => {
    const clean = (params.get(name) ?? "")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, "")
      .trim();
    return Array.from(clean).slice(0, max).join("");
  };

  const title = read("title", 80) || "Litho";
  const tagline = read("tagline", 80);
  const kicker = read("kicker", 40).toUpperCase();
  const theme = svgTheme(request);

  const heading = kicker ? `LITHO / ${kicker}` : "LITHO";

  return respond(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 320" width="1280" height="320" role="img">
  <title>${escapeXml(tagline ? `${title}: ${tagline}` : title)}</title>
  <rect x="1" y="1" width="1278" height="318" fill="${theme.bg}" stroke="${theme.line}" stroke-width="2"/>
  <path d="M976 1V319" stroke="${theme.line}" stroke-width="2"/>
  <path fill="${theme.accent}" d="M72 58h12v12H72z"/>
  <text x="100" y="71" fill="${theme.muted}" font-family="${SVG_FONTS.mono}" font-size="18" letter-spacing="3">${escapeXml(heading)}</text>
  <g font-family="${SVG_FONTS.serif}">
    <text x="68" y="196" fill="${theme.ink}" font-size="${fit(title, 120, 1650)}">${escapeXml(title)}</text>
    <text x="72" y="256" fill="${theme.muted}" font-size="${fit(tagline, 34, 1850)}" font-style="italic">${escapeXml(tagline)}</text>
  </g>
  <g transform="translate(1048 69) scale(.65) translate(-16 -16)">
    <path fill="${theme.accent}" d="M16 16h86v80H16z"/>
    <path fill="${theme.ink}" d="M16 114h86v80H16zM16 212H220L262 254V296H16Z"/>
  </g>
</svg>`);
}