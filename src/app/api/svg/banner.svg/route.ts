import {
  escapeXml,
  getParam,
  respond,
  SVG_FONTS,
  svgTheme,
} from "../shared";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = getParam(request, "title", 80, "Litho");
  const tagline = getParam(request, "tagline", 80);
  const kicker = escapeXml((params.get("kicker") ?? "").slice(0, 40).toUpperCase());
  const theme = svgTheme(request);

  const length = (params.get("title") ?? "Litho").slice(0, 80).length;
  const titleSize = Math.min(128, Math.floor(2200 / Math.max(length, 1)));
  const kickerText = kicker ? ` / ${kicker}` : "";

  return respond(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 400" width="1280" height="400">
  <rect x="1" y="1" width="1278" height="398" fill="${theme.bg}" stroke="${theme.line}" stroke-width="2"/>
  <path d="M1 76H1279" stroke="${theme.line}" stroke-width="2"/>
  <g transform="translate(48 22) scale(.125) translate(-16 -16)">
    <path fill="${theme.accent}" d="M16 16h86v80H16z"/>
    <path fill="${theme.ink}" d="M16 114h86v80H16zM16 212H220L262 254V296H16Z"/>
  </g>
  <g font-family="${SVG_FONTS.mono}" font-size="20" letter-spacing="2">
    <text x="100" y="47" fill="${theme.ink}">LITHO${kickerText}</text>
  </g>
  <g font-family="${SVG_FONTS.serif}">
    <text x="48" y="218" fill="${theme.ink}" font-size="${titleSize}">${title}</text>
    <text x="50" y="282" fill="${theme.muted}" font-size="36" font-style="italic">${tagline}</text>
  </g>
  <path fill="${theme.accent}" d="M50 330h64v6H50z"/>
</svg>`);
}
