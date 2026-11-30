import {
  escapeXml,
  getParam,
  respond,
  SVG_FONTS,
  svgTheme,
} from "../shared";

export function GET(request: Request) {
  const num = getParam(request, "num", 4);
  const label = (new URL(request.url).searchParams.get("label") ?? "Website")
    .slice(0, 32)
    .toUpperCase();
  const theme = svgTheme(request);

  const textWidth = label.length * 9;
  const textX = num ? 34 : 12;
  const width = textX + textWidth + 12;

  return respond(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 34" width="${width}" height="34">
  <rect x=".5" y=".5" width="${width - 1}" height="33" fill="${theme.bg}" stroke="${theme.line}"/>
  <g font-family="${SVG_FONTS.mono}">
    <text x="12" y="21" fill="${theme.accent}" font-size="11">${num}</text>
    <text x="${textX}" y="22" fill="${theme.ink}" font-size="13" textLength="${textWidth}" lengthAdjust="spacingAndGlyphs">${escapeXml(label)}</text>
  </g>
</svg>`);
}
