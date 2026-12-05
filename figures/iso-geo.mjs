// Minimal 30-degree isometric geometry helpers for clean architectural SVG diagrams.

const COS30 = 0.8660254;
const SIN30 = 0.5;

export const r1 = (n) => Math.round(n * 10) / 10;

export function isoProject(ox, oy, x, y, z = 0) {
  return [
    r1(ox + (x - y) * COS30),
    r1(oy + (x + y) * SIN30 - z),
  ];
}

export function polyPoints(pts) {
  return pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
}

export function pathPoints(pts, close = true) {
  const segs = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${r1(x)} ${r1(y)}`);
  return segs.join(" ") + (close ? " Z" : "");
}

/**
 * Draw a crisp 3-face isometric prism anchored at its back-top-center origin (ox, oy)
 * where +x goes right-down, +y goes left-down, +z goes up.
 */
export function isoBox({
  ox,
  oy,
  w,
  d,
  h,
  topFill = "var(--ef-top)",
  leftFill = "var(--ef-left)",
  rightFill = "var(--ef-right)",
  stroke = "var(--ef-stroke)",
  ridge = "var(--ef-ridge)",
  strokeWidth = 1.1,
  shadow = false,
  className = "",
}) {
  const p000 = isoProject(ox, oy, 0, 0, 0);
  const p100 = isoProject(ox, oy, w, 0, 0);
  const p110 = isoProject(ox, oy, w, d, 0);
  const p010 = isoProject(ox, oy, 0, d, 0);

  const p001 = isoProject(ox, oy, 0, 0, h);
  const p101 = isoProject(ox, oy, w, 0, h);
  const p111 = isoProject(ox, oy, w, d, h);
  const p011 = isoProject(ox, oy, 0, d, h);

  const shadowEl = shadow
    ? `<polygon points="${polyPoints([
        [p000[0], p000[1] + 6],
        [p100[0] + 4, p100[1] + 7],
        [p110[0], p110[1] + 10],
        [p010[0] - 4, p010[1] + 7],
      ])}" fill="var(--ef-shadow)" />`
    : "";

  const leftFace = `<polygon points="${polyPoints([p011, p111, p110, p010])}" fill="${leftFill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  const rightFace = `<polygon points="${polyPoints([p111, p101, p100, p110])}" fill="${rightFill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  const topFace = `<polygon points="${polyPoints([p001, p101, p111, p011])}" fill="${topFill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  const ridgeLine = ridge
    ? `<polyline points="${polyPoints([p011, p111, p101])}" fill="none" stroke="${ridge}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />`
    : "";

  const cls = className ? ` class="${className}"` : "";
  return `<g${cls}>${shadowEl}${leftFace}${rightFace}${topFace}${ridgeLine}</g>`;
}

/**
 * Draw a crisp isometric cylinder (database tier / hardware module).
 */
export function isoCylinder({
  cx,
  cy,
  rx,
  ry = rx * 0.44,
  h,
  bodyFill,
  topFill = "var(--ef-top)",
  stroke = "var(--ef-stroke)",
  ridge = "var(--ef-ridge)",
  strokeWidth = 1.15,
  shadow = false,
}) {
  const xL = r1(cx - rx);
  const xR = r1(cx + rx);
  const yTop = r1(cy - h);
  const yBot = r1(cy);
  const rrx = r1(rx);
  const rry = r1(ry);

  const shadowEl = shadow
    ? `<ellipse cx="${r1(cx)}" cy="${r1(yBot + 7)}" rx="${r1(rx * 1.06)}" ry="${r1(ry * 1.12)}" fill="var(--ef-shadow)" />`
    : "";

  const wall = `<path d="M ${xL} ${yTop} L ${xL} ${yBot} A ${rrx} ${rry} 0 0 0 ${xR} ${yBot} L ${xR} ${yTop} Z" fill="${bodyFill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  const top = `<ellipse cx="${r1(cx)}" cy="${yTop}" rx="${rrx}" ry="${rry}" fill="${topFill}" stroke="${stroke}" stroke-width="${strokeWidth}" />`;
  const rim = `<path d="M ${xL} ${yTop} A ${rrx} ${rry} 0 0 0 ${xR} ${yTop}" fill="none" stroke="${ridge}" stroke-width="1" opacity="0.85" />`;

  return `<g>${shadowEl}${wall}${top}${rim}</g>`;
}

/**
 * Clean horizontal pill badge inside SVG (always legible, never distorted).
 */
export function svgPill({
  cx,
  cy,
  w,
  h = 24,
  text,
  fill = "var(--ef-pill-bg)",
  stroke = "var(--ef-pill-border)",
  textFill = "var(--ef-text)",
  fontSize = 11.5,
  fontWeight = 600,
  mono = true,
  dotFill = null,
}) {
  const x = r1(cx - w / 2);
  const y = r1(cy - h / 2);
  const rx = r1(h / 2);
  const fontFam = mono ? "var(--ef-mono)" : "var(--ef-sans)";
  const textX = dotFill ? r1(cx + 5) : r1(cx);
  const dot = dotFill
    ? `<circle cx="${r1(x + 12)}" cy="${r1(cy)}" r="3.2" fill="${dotFill}" />`
    : "";

  return `<g>
    <rect x="${x}" y="${y}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1" />
    ${dot}
    <text x="${textX}" y="${r1(cy + 0.5)}" text-anchor="middle" dominant-baseline="central" fill="${textFill}" font-family="${fontFam}" font-size="${fontSize}" font-weight="${fontWeight}" letter-spacing="0.01em">${text}</text>
  </g>`;
}
