/**
 * Writes every page of the docs as finished HTML, so that it is there before any script runs, for readers, search
 * engines and assistants alike. Runs after the client and the server build, as part of `pnpm run build`.
 * Also writes the share image of every page, the 404 page, sitemap.xml and llms.txt from the same list of pages.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, "dist");
const SERVER = join(ROOT, "node_modules", ".docs-server");
const ORIGIN = "https://docs.eigna.ai";

const { renderApp, PAGE_ORDER, pageMeta, documentTitle, ogCard, OG_LOCKUP } = await import(pathToFileURL(join(SERVER, "entry-server.js")).href);
const { renderOg } = await import(pathToFileURL(join(ROOT, "scripts", "og.mjs")).href);
/**
 * The styles go into every page itself instead of a file of their own: the first screen then paints without waiting for
 * a second request, and as the site turns into an app after that, no later page needs the file either.
 */
const inlineStyles = (html) => {
  const link = html.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/);
  if (!link) return html;
  const css = readFileSync(join(DIST, link[1]), "utf8").replace(/<\/style/gi, "<\\/style");
  return html.replace(link[0], () => `<style>${css}</style>`);
};
const template = inlineStyles(readFileSync(join(DIST, "index.html"), "utf8"));
const manifest = JSON.parse(readFileSync(join(DIST, ".vite", "manifest.json"), "utf8"));

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The file a page is written in, to load its code together with the page. */
const moduleOf = (path) => {
  if (path === "/") return "src/pages/HomePage.tsx";
  if (path === "/cli") return "src/pages/CliPage.tsx";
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

/** Where the share image of a page is served. */
const ogPath = (path) => `/og${path === "/" ? "/index" : path}.png`;

for (const path of PAGE_ORDER) {
  const png = await renderOg(ogCard(path), path, OG_LOCKUP);
  const ogFile = join(DIST, ogPath(path).slice(1));
  mkdirSync(dirname(ogFile), { recursive: true });
  writeFileSync(ogFile, png);
}

/** The head of a page for sharing: what it is, where it lives and the image that shows it. */
const shareHead = (path, title, description) => {
  const image = `${ORIGIN}${ogPath(path)}`;
  const alt = escape(path === "/" ? "Eigna Docs: Build on Eigna" : `${pageMeta(path).title}, in the Eigna Docs`);
  return [
    `<meta property="og:type" content="${path === "/" ? "website" : "article"}" />`,
    `<meta property="og:site_name" content="Eigna Docs" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${ORIGIN}${path}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${alt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
  ];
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
        ? { "@type": "WebSite", name: "Eigna Docs", url, description, inLanguage: "en", image: `${ORIGIN}${ogPath(path)}`, publisher: { "@type": "Organization", name: "Eigna Labs, Inc.", url: "https://www.eigna.ai", logo: `${ORIGIN}/brand/icon-512.png` } }
        : {
            "@type": "TechArticle",
            headline: pageMeta(path).title,
            description,
            url,
            image: `${ORIGIN}${ogPath(path)}`,
            inLanguage: "en",
            isPartOf: { "@type": "WebSite", name: "Eigna Docs", url: ORIGIN },
            publisher: { "@type": "Organization", name: "Eigna Labs, Inc.", url: "https://www.eigna.ai", logo: `${ORIGIN}/brand/icon-512.png` },
          },
      { "@type": "BreadcrumbList", itemListElement: breadcrumbs(path) },
    ],
  };
  const head = [
    ...(font ? [`<link rel="preload" as="font" type="font/woff2" crossorigin href="/${font}" />`] : []),
    ...preloads(path),
    ...shareHead(path, title, description),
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

// The page for an address that is not here: served by Vercel with status 404, never indexed.
{
  const body = await renderApp("/404");
  const title = "Eigna Docs: This page is not here";
  const description = "The address may be old or mistyped. The search finds every page, endpoint and message of the Eigna Docs.";
  const head = [...(font ? [`<link rel="preload" as="font" type="font/woff2" crossorigin href="/${font}" />`] : []), ...shareHead("/", title, description)];
  const html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}" />`)
    .replace(/<meta name="robots"[^>]*>/, () => `<meta name="robots" content="noindex" />`)
    .replace(/<link rel="canonical"[^>]*>\s*/, () => "")
    .replace("<!--head-->", () => head.join("\n    "))
    .replace('<div id="root"></div>', () => `<div id="root" data-path="/404">${body}</div>`);
  writeFileSync(join(DIST, "404.html"), html);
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
console.log(`Prerendered ${PAGE_ORDER.length} pages, their share images and the 404 page.`);
