import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { INTERFERENCE_CSS } from "./interference-css.mjs";
import { buildFigure1 } from "./fig1-architecture.mjs";
import { buildFigure2 } from "./fig2-pq-vault.mjs";
import { buildFigure3 } from "./fig3-privacy-firewall.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const DIST = join(HERE, "dist");
const FIGURES_TSX = join(ROOT, "src", "components", "figures");
const STYLES_DIR = join(ROOT, "src", "styles");

mkdirSync(DIST, { recursive: true });
mkdirSync(FIGURES_TSX, { recursive: true });
mkdirSync(STYLES_DIR, { recursive: true });

const PAGE_CSS = `
* { box-sizing: border-box; }
html { color-scheme: dark; }
html[data-theme="light"] { color-scheme: light; }
body {
  margin: 0;
  background: var(--page-bg, #0b0c10);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Onest", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.preview-wrap {
  width: min(820px, 100% - 28px);
  margin: 24px auto 32px;
}
@media (max-width: 520px) {
  .preview-wrap {
    width: calc(100% - 16px);
    margin: 12px auto 20px;
  }
}
`;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function svgToJsx(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\bclass=/g, "className=")
    .replace(/\bstroke-width=/g, "strokeWidth=")
    .replace(/\bstroke-linecap=/g, "strokeLinecap=")
    .replace(/\bstroke-linejoin=/g, "strokeLinejoin=")
    .replace(/\bstroke-dasharray=/g, "strokeDasharray=")
    .replace(/\bstroke-opacity=/g, "strokeOpacity=")
    .replace(/\bfill-opacity=/g, "fillOpacity=")
    .replace(/\bfont-family=/g, "fontFamily=")
    .replace(/\bfont-size=/g, "fontSize=")
    .replace(/\bfont-weight=/g, "fontWeight=")
    .replace(/\bletter-spacing=/g, "letterSpacing=")
    .replace(/\btext-anchor=/g, "textAnchor=")
    .replace(/\bdominant-baseline=/g, "dominantBaseline=")
    .replace(/\bstop-color=/g, "stopColor=")
    .replace(/\bstop-opacity=/g, "stopOpacity=");
}

function buildStandaloneHtml(fig, theme) {
  const defaultIdx = fig.defaultModeIndex ?? 0;
  const pageBg = theme === "light" ? "#f7f8fa" : "#0b0c10";
  const modesJson = JSON.stringify(fig.modes);

  const tabsHtml = fig.modes
    .map(
      (m, i) =>
        `<button type="button" class="ef-tab" data-index="${i}" data-tone="${m.tone}" data-active="${i === defaultIdx}" aria-pressed="${i === defaultIdx}"><span class="ef-tab-dot" aria-hidden="true"></span><span>${escapeHtml(m.label)}</span></button>`,
    )
    .join("");

  const script = `
const MODES = ${modesJson};
const params = new URLSearchParams(window.location.search);
let modeIndex = params.has("mode") ? Math.max(0, Math.min(MODES.length - 1, Number(params.get("mode")) || 0)) : ${defaultIdx};

const card = document.querySelector(".ef-card");
const stage = document.querySelector(".ef-stage");
const statusPill = document.querySelector(".ef-status-pill");
const statusText = document.querySelector("[data-status-text]");
const tabs = Array.from(document.querySelectorAll(".ef-tab"));
const inspectorRoot = document.querySelector("[data-inspector]");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderSegments(segs) {
  return segs.map((seg) => {
    const html = esc(seg.text).replace(/\\n/g, "<br/>");
    return seg.tone ? '<span class="ef-token" data-tone="' + seg.tone + '">' + html + "</span>" : html;
  }).join("");
}

function paint() {
  const m = MODES[modeIndex];
  card.setAttribute("data-mode", m.id);
  statusPill.setAttribute("data-tone", m.tone);
  statusText.textContent = m.status;
  tabs.forEach((btn, idx) => {
    const active = idx === modeIndex;
    btn.setAttribute("data-active", String(active));
    btn.setAttribute("aria-pressed", String(active));
  });

  const badgesHtml = m.badges
    .map((b) => '<span class="ef-badge" data-tone="' + b.tone + '">' + esc(b.text) + "</span>")
    .join("");

  let bodyHtml = "";
  if (m.kind === "split") {
    bodyHtml =
      '<div class="ef-split">' +
      '<div class="ef-pane" data-tone="' + m.left.tone + '">' +
      '<div class="ef-pane-head"><span class="ef-pane-label">' + esc(m.left.label) + "</span></div>" +
      '<div class="ef-pane-body">' + renderSegments(m.left.segments) + "</div>" +
      "</div>" +
      '<div class="ef-pane" data-tone="' + m.right.tone + '">' +
      '<div class="ef-pane-head"><span class="ef-pane-label">' + esc(m.right.label) + "</span></div>" +
      '<div class="ef-pane-body">' + renderSegments(m.right.segments) + "</div>" +
      "</div>" +
      "</div>";
  } else {
    bodyHtml = '<pre class="ef-code">' + esc(m.code) + "</pre>";
  }

  inspectorRoot.innerHTML =
    '<div class="ef-inspector-bar">' +
    '<span class="ef-inspector-title">' + esc(m.inspectorTitle) + "</span>" +
    '<div class="ef-inspector-badges">' + badgesHtml + "</div>" +
    "</div>" +
    bodyHtml +
    '<p class="ef-note">' + esc(m.note) + "</p>";
}

function selectMode(idx) {
  modeIndex = (idx + MODES.length) % MODES.length;
  paint();
}

tabs.forEach((btn, idx) => btn.addEventListener("click", () => selectMode(idx)));
stage.addEventListener("click", () => selectMode(modeIndex + 1));
stage.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); selectMode(modeIndex + 1); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); selectMode(modeIndex - 1); }
  else if (e.key === "1" || e.key === "2" || e.key === "3") { e.preventDefault(); selectMode(Number(e.key) - 1); }
});

paint();
`;

  return `<!doctype html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(fig.title)} (${theme})</title>
  <style>${INTERFERENCE_CSS}${PAGE_CSS}</style>
</head>
<body style="--page-bg:${pageBg}">
  <main class="preview-wrap">
    <div class="ef-root" data-theme="${theme}">
      <figure class="ef-card" data-mode="${fig.modes[defaultIdx].id}">
        <div class="ef-header">
          <div class="ef-title-wrap">
            <span class="ef-eyebrow">${escapeHtml(fig.eyebrow)}</span>
            <span class="ef-title">${escapeHtml(fig.title)}</span>
          </div>
          <span class="ef-status-pill" data-tone="${fig.modes[defaultIdx].tone}">
            <span class="ef-status-dot" aria-hidden="true"></span>
            <span data-status-text>${escapeHtml(fig.modes[defaultIdx].status)}</span>
          </span>
        </div>
        <div class="ef-tabs" role="toolbar" aria-label="${escapeHtml(fig.title)} mode selector">${tabsHtml}</div>
        <div class="ef-stage" tabindex="0" role="group" aria-label="${escapeHtml(fig.title)}">
          <svg xmlns="http://www.w3.org/2000/svg" class="ef-svg" viewBox="${fig.viewBox}" role="img" aria-label="${escapeHtml(fig.ariaLabel)}">
            ${fig.svgBody}
          </svg>
        </div>
        <figcaption class="ef-inspector" data-inspector></figcaption>
      </figure>
    </div>
  </main>
  <script type="module">${script}</script>
</body>
</html>`;
}

function buildReactTsx(fig) {
  const defaultIdx = fig.defaultModeIndex ?? 0;
  const jsxSvgBody = svgToJsx(fig.svgBody).trim();
  const modesLiteral = JSON.stringify(fig.modes, null, 2);

  return `import { useEffect, useState, type KeyboardEvent } from "react";

interface FigureBadge {
  text: string;
  tone: string;
}

interface FigureSegment {
  text: string;
  tone?: string;
}

interface FigurePane {
  label: string;
  tone: string;
  segments: FigureSegment[];
}

interface FigureMode {
  id: string;
  label: string;
  tone: string;
  status: string;
  inspectorTitle: string;
  badges: FigureBadge[];
  kind: "code" | "split";
  code?: string;
  left?: FigurePane;
  right?: FigurePane;
  note: string;
}

const MODES: FigureMode[] = ${modesLiteral};

export function ${fig.componentName}() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [modeIndex, setModeIndex] = useState(${defaultIdx});

  useEffect(() => {
    const readTheme = (): "dark" | "light" => {
      if (typeof document === "undefined") return "dark";
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    };
    setTheme(readTheme());
    const obs = new MutationObserver(() => setTheme(readTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => obs.disconnect();
  }, []);

  const selectMode = (idx: number) => {
    setModeIndex((idx + MODES.length) % MODES.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectMode(modeIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectMode(modeIndex - 1);
    } else if (event.key === "1" || event.key === "2" || event.key === "3") {
      event.preventDefault();
      selectMode(Number(event.key) - 1);
    }
  };

  const renderSegments = (segments: FigureSegment[]) =>
    segments.map((seg, idx) => {
      const lines = seg.text.split("\\n");
      const content = lines.map((line, li) => (
        <span key={li}>
          {li > 0 ? <br /> : null}
          {line}
        </span>
      ));
      if (seg.tone) {
        return (
          <span key={idx} className="ef-token" data-tone={seg.tone}>
            {content}
          </span>
        );
      }
      return <span key={idx}>{content}</span>;
    });

  const active = MODES[modeIndex];

  return (
    <div className="ef-root" data-theme={theme}>
      <figure className="ef-card" data-mode={active.id}>
        <div className="ef-header">
          <div className="ef-title-wrap">
            <span className="ef-eyebrow">${fig.eyebrow}</span>
            <span className="ef-title">${fig.title}</span>
          </div>
          <span className="ef-status-pill" data-tone={active.tone}>
            <span className="ef-status-dot" aria-hidden="true" />
            <span>{active.status}</span>
          </span>
        </div>

        <div className="ef-tabs" role="toolbar" aria-label={${JSON.stringify(fig.title + " mode selector")}}>
          {MODES.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              className="ef-tab"
              data-mode={m.id}
              data-tone={m.tone}
              data-active={String(idx === modeIndex)}
              aria-pressed={idx === modeIndex}
              onClick={() => selectMode(idx)}
            >
              <span className="ef-tab-dot" aria-hidden="true" />
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <div
          className="ef-stage"
          tabIndex={0}
          role="group"
          aria-label={${JSON.stringify(fig.title)}}
          aria-valuetext={active.label + " : " + active.status}
          onClick={() => selectMode(modeIndex + 1)}
          onKeyDown={handleKeyDown}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ef-svg"
            viewBox="${fig.viewBox}"
            role="img"
            aria-label={${JSON.stringify(fig.ariaLabel)}}
          >
            ${jsxSvgBody}
          </svg>
        </div>

        <figcaption className="ef-inspector">
          <div className="ef-inspector-bar">
            <span className="ef-inspector-title">{active.inspectorTitle}</span>
            <div className="ef-inspector-badges">
              {active.badges.map((b) => (
                <span key={b.text} className="ef-badge" data-tone={b.tone}>
                  {b.text}
                </span>
              ))}
            </div>
          </div>

          {active.kind === "split" && active.left && active.right ? (
            <div className="ef-split">
              <div className="ef-pane" data-tone={active.left.tone}>
                <div className="ef-pane-head">
                  <span className="ef-pane-label">{active.left.label}</span>
                </div>
                <div className="ef-pane-body">{renderSegments(active.left.segments)}</div>
              </div>
              <div className="ef-pane" data-tone={active.right.tone}>
                <div className="ef-pane-head">
                  <span className="ef-pane-label">{active.right.label}</span>
                </div>
                <div className="ef-pane-body">{renderSegments(active.right.segments)}</div>
              </div>
            </div>
          ) : (
            <pre className="ef-code">{active.code}</pre>
          )}

          <p className="ef-note">{active.note}</p>
        </figcaption>
      </figure>
    </div>
  );
}
`;
}

// Write shared Interference figure CSS into Vite styles directory
writeFileSync(join(STYLES_DIR, "figures.css"), INTERFERENCE_CSS);

const fig1 = buildFigure1();
const fig2 = buildFigure2();
const fig3 = { ...buildFigure3(), defaultModeIndex: 1 };

for (const fig of [fig1, fig2, fig3]) {
  for (const theme of ["dark", "light"]) {
    const htmlPath = join(DIST, `${fig.id}-${theme}.html`);
    writeFileSync(htmlPath, buildStandaloneHtml(fig, theme));
    console.log("wrote", htmlPath);
  }
  const tsxCode = buildReactTsx(fig);
  const tsxPath = join(FIGURES_TSX, `${fig.componentName}.tsx`);
  writeFileSync(tsxPath, tsxCode);
  console.log(`wrote ${tsxPath} (${Buffer.byteLength(tsxCode)} bytes)`);
}
