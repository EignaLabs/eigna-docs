/**
 * Writes every page of the docs as finished HTML, so that it is there before any script runs, for readers, search
 * engines and assistants alike. Runs after the client and the server build, as part of `pnpm run build`.
 * Also writes sitemap.xml and llms.txt from the same list of pages.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, "dist");
const SERVER = join(ROOT, "node_modules", ".docs-server");
const ORIGIN = "https://docs.eigna.ai";

const { renderApp, PAGE_ORDER, pageMeta, documentTitle } = await import(pathToFileURL(join(SERVER, "entry-server.js")).href);
const template = readFileSync(join(DIST, "index.html"), "utf8");
const manifest = JSON.parse(readFileSync(join(DIST, ".vite", "manifest.json"), "utf8"));

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The file a page is written in, to load its code together with the page. */
const moduleOf = (path) => {
  if (path === "/") return "src/pages/HomePage.tsx";
  if (path.startsWith("/security")) return "src/pages/SecurityPage.tsx";
  if (path.startsWith("/api-reference")) return "src/pages/RestApiPage.tsx";
  if (path.startsWith("/websockets")) return "src/pages/WebSocketsPage.tsx";
  if (path.startsWith("/protobuf")) return "src/pages/ProtobufPage.tsx";
  if (path.startsWith("/sdks")) return "src/pages/SdksPage.tsx";
  return /\/(overview|acp|plugins-mcp)$/.test(path) ? "src/pages/ArchitecturePage.tsx" : "src/pages/PlatformGuidesPage.tsx";
};
const preloads = (path) => {
  const entry = Object.values(manifest).find((chunk) => chunk.isEntry);
  const loaded = new Set([entry.file, ...(entry.imports ?? []).map((i) => manifest[i].file)]);
  const files = new Set();
  const collect = (key) => {
    const chunk = manifest[key];
    if (!chunk || files.has(chunk.file)) return;
    if (!loaded.has(chunk.file)) files.add(chunk.file);
    for (const i of chunk.imports ?? []) collect(i);
  };
  collect(moduleOf(path));
  return [...files].map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
};
// The Latin cut of the one typeface, fetched before the styles ask for it.
const font = Object.values(manifest).flatMap((chunk) => chunk.assets ?? []).find((file) => /onest-latin-wght-normal/.test(file));

const breadcrumbs = (path) => {
  const parts = [["Eigna Docs", "/"]];
  if (path.startsWith("/api-reference/op/")) parts.push([pageMeta("/api-reference").title, "/api-reference"]);
  else if (/^\/(websockets|protobuf)\/./.test(path)) parts.push([pageMeta(`/${path.split("/")[1]}`).title, `/${path.split("/")[1]}`]);
  if (path !== "/") parts.push([pageMeta(path).title, path]);
  return parts.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${ORIGIN}${href}` }));
};

for (const path of PAGE_ORDER) {
  const body = await renderApp(path);
  const { description } = pageMeta(path);
  const title = documentTitle(path);
  const url = `${ORIGIN}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      path === "/"
        ? { "@type": "WebSite", name: "Eigna Docs", url, description, publisher: { "@type": "Organization", name: "Eigna Labs, Inc.", url: "https://www.eigna.ai" } }
        : { "@type": "TechArticle", headline: pageMeta(path).title, description, url, inLanguage: "en", publisher: { "@type": "Organization", name: "Eigna Labs, Inc.", url: "https://www.eigna.ai" } },
      { "@type": "BreadcrumbList", itemListElement: breadcrumbs(path) },
    ],
  };
  const head = [
    ...(font ? [`<link rel="preload" as="font" type="font/woff2" crossorigin href="/${font}" />`] : []),
    ...preloads(path),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Eigna Docs" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ORIGIN}/brand/share.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Eigna Docs: AI of your own, Bots of your own" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");
  const html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${url}" />`)
    .replace("<!--head-->", () => head)
    .replace('<div id="root"></div>', () => `<div id="root" data-path="${path}">${body}</div>`);
  const file = join(DIST, path === "/" ? "index.html" : `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGE_ORDER.map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join("\n")}\n</urlset>\n`,
);
writeFileSync(
  join(DIST, "llms.txt"),
  `# Eigna Docs\n\n> ${pageMeta("/").description}\n\nBase address of the API: https://api.eigna.ai, with an organization API key as Bearer token.\n\n## Pages\n\n${PAGE_ORDER.map((p) => `- [${pageMeta(p).title}](${ORIGIN}${p}): ${pageMeta(p).description}`).join("\n")}\n\n## Contracts\n\n- [OpenAPI 3.1](${ORIGIN}/contracts/eigna-public-rest.openapi.json)\n- [AsyncAPI 3.0](${ORIGIN}/contracts/eigna-realtime.asyncapi.json)\n- [Digests of every contract file](${ORIGIN}/contracts/manifest.json)\n`,
);
rmSync(join(DIST, ".vite"), { recursive: true, force: true });
rmSync(SERVER, { recursive: true, force: true });
console.log(`Prerendered ${PAGE_ORDER.length} pages.`);
