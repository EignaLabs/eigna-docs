/**
 * The share image of every page: 1200 by 630, drawn at build time from the page's own title, section and lead, so a
 * new endpoint or channel has its image the moment it has its page. Layout with Satori, pixels with resvg.
 * Onest in its two static cuts and the figure (rendered once from the 3D docs figure) live beside this file.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "og");
const FONTS = [300, 400].map((weight) => ({ name: "Onest", data: readFileSync(join(HERE, `onest-${weight}.ttf`)), weight, style: "normal" }));
const FIGURE = `data:image/png;base64,${readFileSync(join(HERE, "figure.png")).toString("base64")}`;
/** The advance of every character of Onest Light, to set the type to the room it has. */
const METRICS = JSON.parse(readFileSync(join(HERE, "onest-300-widths.json"), "utf8"));

const W = 1200;
const H = 630;
const LEFT = 80;
const INK = "#ffffff";
const SOFT = "rgba(213, 216, 220, 0.8)";
const FAINT = "rgba(213, 216, 220, 0.62)";
const QUIET = "rgba(213, 216, 220, 0.38)";
const TONE = { GET: "#93ada4", POST: "#9db6cc", PUT: "#b9a68c", PATCH: "#b9a68c", DELETE: "#c08e85", Receive: "#93ada4", Send: "#9db6cc" };

/** A text that breaks only between its words, never at a hyphen or a slash inside one, as it was measured. */
const words = (text, style, space) =>
  h(
    "div",
    { style: { display: "flex", flexWrap: "wrap", columnGap: space, ...style } },
    ...text.split(" ").map((word) => h("span", { style: { whiteSpace: "nowrap" } }, word)),
  );

/** An element as Satori reads it. */
const h = (type, props, ...children) => ({ type, props: { ...props, children: children.length > 1 ? children : children[0] } });
const svgData = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const TRACK = -0.042;
const COLUMN = 590;

/** The width of a line of Onest Light, in pixels. */
const widthOf = (text, size, tracking = 0) => [...text].reduce((w, ch) => w + ((METRICS.adv[ch] ?? METRICS.fallback) / METRICS.upm + tracking) * size, 0);

/** How many lines a text takes in a column, wrapped at spaces. A word wider than the column does not fit at all. */
function linesOf(text, size, width, tracking = 0) {
  let lines = 1;
  let line = "";
  for (const word of text.split(" ")) {
    if (widthOf(word, size, tracking) > width) return Number.POSITIVE_INFINITY;
    const next = line ? `${line} ${word}` : word;
    if (widthOf(next, size, tracking) <= width) line = next;
    else {
      lines += 1;
      line = word;
    }
  }
  return lines;
}

/** The title as large as it can be: on one line up to 88 px, else on two lines up to 76 px. */
function titleSize(title) {
  for (const size of [88, 82, 76, 70, 64]) if (linesOf(title, size, COLUMN, TRACK) === 1) return size;
  for (const size of [76, 70, 64, 58, 52, 46]) if (linesOf(title, size, COLUMN, TRACK) <= 2) return size;
  return 40;
}

/** The lead whole: in two lines if it fits, else its first sentence, else a little smaller in three. Never cut. */
function fitLead(lead) {
  if (linesOf(lead, 25, 600) <= 2) return { text: lead, size: 25, lines: 2 };
  const first = lead.match(/^.+?[.!?](?=\s|$)/)?.[0];
  if (first && first.length < lead.length && linesOf(first, 25, 600) <= 2) return { text: first, size: 25, lines: 2 };
  return { text: lead, size: 23, lines: 3 };
}

function lockup({ viewBox, mark, word }) {
  const [, , vw, vh] = viewBox.split(" ").map(Number);
  const height = 33;
  const logo = svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${INK}"><path d="${mark}"/><path d="${word}"/></svg>`);
  return h(
    "div",
    { style: { position: "absolute", left: LEFT, top: 72, display: "flex", alignItems: "center", gap: 12 } },
    h("img", { src: logo, width: Math.round((height * vw) / vh), height }),
    h(
      "div",
      { style: { display: "flex", alignItems: "center", height: 28, padding: "0 12px", borderRadius: 999, border: "1px solid rgba(255, 255, 255, 0.24)", fontSize: 15, color: INK } },
      "Docs",
    ),
  );
}

function card({ title, lead, section, icon, method, address }, path, logo) {
  const size = titleSize(title);
  const said = lead ? fitLead(lead) : null;
  const eyebrow = section
    ? h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 24, fontSize: 21, color: FAINT } },
        icon
          ? h("img", {
              src: svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${FAINT}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`),
              width: 24,
              height: 24,
            })
          : null,
        section,
      )
    : null;
  const where = method
    ? h(
        "div",
        { style: { display: "flex", alignItems: "baseline", gap: 14, marginTop: 28, fontSize: 25 } },
        h("span", { style: { fontSize: 19, fontWeight: 400, letterSpacing: "0.02em", color: TONE[method] ?? FAINT } }, method),
        h("span", { style: { color: "rgba(255, 255, 255, 0.92)", letterSpacing: "-0.005em" } }, address),
      )
    : null;
  const url = path === "/" ? "" : path;

  return h(
    "div",
    {
      style: {
        width: W,
        height: H,
        position: "relative",
        display: "flex",
        backgroundColor: "#0d0e10",
        backgroundImage: "radial-gradient(560px 460px at 930px 330px, #191b1f 0%, #0d0e10 72%)",
        fontFamily: "Onest",
        fontWeight: 300,
        color: INK,
      },
    },
    h("img", { src: FIGURE, width: 520, height: 610, style: { position: "absolute", left: 664, top: 10 } }),
    lockup(logo),
    h(
      "div",
      { style: { position: "absolute", left: LEFT, top: 128, bottom: 118, width: 620, display: "flex", flexDirection: "column", justifyContent: "center" } },
      eyebrow,
      words(title, { fontSize: size, lineHeight: 1.04, letterSpacing: `${TRACK * size}px`, maxWidth: COLUMN }, `${((METRICS.adv[" "] / METRICS.upm + TRACK) * size).toFixed(1)}px`),
      where,
      said
        ? words(said.text, { marginTop: where ? 18 : 26, fontSize: said.size, lineHeight: 1.42, color: SOFT, maxWidth: 600 }, `${((METRICS.adv[" "] / METRICS.upm) * said.size).toFixed(1)}px`)
        : null,
    ),
    h(
      "div",
      { style: { position: "absolute", left: LEFT, bottom: 66, width: 660, display: "flex", fontSize: 20, color: FAINT, whiteSpace: "nowrap", overflow: "hidden" } },
      "docs.eigna.ai",
      url ? h("span", { style: { color: QUIET, overflow: "hidden", textOverflow: "ellipsis" } }, url) : null,
    ),
  );
}

/** The PNG of one page. */
export async function renderOg(data, path, logo) {
  const svg = await satori(card(data, path, logo), { width: W, height: H, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: "width", value: W }, font: { loadSystemFonts: false } }).render().asPng();
}
