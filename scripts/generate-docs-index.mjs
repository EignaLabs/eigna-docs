/**
 * Writes the two indexes of the docs from the pages themselves:
 *   src/generated/outline.json     navigation, counts and the outline of every page
 *   src/generated/docs-index.json  every section as plain text, for the search and the assistant
 * Run after a page or the reference data has changed. With --check it only compares, and fails when they differ.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "node-html-parser";
import { build } from "vite";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const GENERATED = join(ROOT, "src", "generated");
const OUTLINE = join(GENERATED, "outline.json");
const INDEX = join(GENERATED, "docs-index.json");
const check = process.argv.includes("--check");

const read = (file) => readFileSync(join(GENERATED, file), "utf8");
const rest = JSON.parse(read("rest-reference.json"));
const realtime = JSON.parse(read("realtime-reference.json"));
const proto = JSON.parse(read("proto-reference.json"));

const outline = {
  stats: {
    operations: rest.stats.operationCount,
    paths: rest.stats.pathCount,
    schemas: rest.stats.schemaCount,
    channels: realtime.stats.channelCount,
    protoFiles: proto.stats.protoFileCount,
    messages: proto.stats.messageCount,
    services: proto.stats.serviceCount,
  },
  operations: rest.operations.map(({ id, method, path, summary, tag }) => ({ id, method, path, summary, tag })),
  channels: realtime.channels.map(({ id, channel, eventType, direction, group, summary }) => ({ id, channel, eventType, direction, group, summary })),
  protos: proto.files.map((f) => ({ id: f.id, name: f.name, messages: f.messages.length, services: f.services.length, enums: f.enums.length, bytes: f.bytes })),
  toc: {},
};

let before = null;
try {
  before = { outline: readFileSync(OUTLINE, "utf8"), index: readFileSync(INDEX, "utf8") };
} catch {
  // First run.
}
// The pages read the outline while they render, so the navigation data has to be on disk first.
if (!check) {
  const toc = before ? JSON.parse(before.outline).toc : {};
  writeFileSync(OUTLINE, `${JSON.stringify({ ...outline, toc }, null, 2)}\n`);
}

const tmp = mkdtempSync(join(ROOT, "node_modules", ".docs-index-"));
const sections = [];
try {
  await build({
    root: ROOT,
    logLevel: "error",
    build: { ssr: "src/entry-server.tsx", outDir: tmp, emptyOutDir: true },
  });
  const { renderPage, PAGE_ORDER, pageMeta } = await import(pathToFileURL(join(tmp, "entry-server.js")).href);

  const clean = (text) => text.replace(/\s+/g, " ").replace(/\s+([,;:)]|\.(?=\s|$))/g, "$1").trim();
  /** The words of a section, with a full stop between blocks so that cells and list items do not run together. */
  const textOf = (node) => {
    const parts = [];
    const walk = (n) => {
      if (n.nodeType === 3) {
        parts.push(n.text);
        return;
      }
      if (n.getAttribute?.("data-index") === "skip" || n.getAttribute?.("aria-hidden") === "true") return;
      if (["PRE", "SVG", "BUTTON", "SCRIPT", "STYLE"].includes(n.tagName)) return;
      if (n.tagName === "THEAD" || n.tagName === "H1") return;
      n.childNodes.forEach((child, i) => {
        walk(child);
        // Two elements without a space between them are two words.
        if (child.nodeType === 1 && n.childNodes[i + 1]?.nodeType === 1) parts.push(" ");
      });
      const isBlock = ["P", "LI", "TR", "DD", "H2", "H3", "H4", "FIGCAPTION"].includes(n.tagName) || /(^| )block( |$)/.test(n.getAttribute?.("class") ?? "");
      if (n.tagName === "DT" || (n.tagName === "TD" && n.parentNode.querySelector("td") === n)) parts.push(": ");
      else if (n.tagName === "TD") parts.push(", ");
      else if (isBlock) parts.push(". ");
      else if (n.tagName === "DIV") parts.push(" ");
    };
    walk(node);
    return clean(parts.join(""))
      .replace(/[,\s]+\./g, ".")
      .replace(/(?:\s*\.){2,}/g, ".")
      .replace(/([?:!])\s*[.,]/g, "$1")
      .replace(/\.,/g, ",");
  };
  const codesOf = (node, limit = Number.POSITIVE_INFINITY) => {
    const codes = node
      .querySelectorAll("pre[data-code]")
      .slice(0, limit)
      .map((pre) => ({
        title: pre.getAttribute("data-code") ?? "",
        lang: pre.getAttribute("data-lang") ?? "text",
        text: pre.querySelectorAll(".code-line").map((l) => l.text.replace(/\u00a0/g, "")).join("\n").trim(),
      }));
    return codes.length ? { codes } : {};
  };

  for (const path of PAGE_ORDER) {
    const html = await renderPage(path);
    const root = parse(html, { comment: false, blockTextElements: {} });
    const meta = pageMeta(path);
    const found = root.querySelectorAll("[data-section]");
    outline.toc[path] = found.filter((s) => s.getAttribute("data-toc") !== "skip").map((s) => ({ id: s.getAttribute("id"), title: s.getAttribute("data-section") }));
    const head = root.querySelector("[data-page-head]");
    // An endpoint and a channel show their example beside the text; it belongs to the page as a whole. One language is
    // enough: the operation name tells the SDK calls.
    const reference = /^\/(api-reference\/op|websockets)\/./.test(path);
    // The source of a .proto file repeats its messages, which are listed by name below.
    const source = /^\/protobuf\/./.test(path);
    sections.push({ path, page: meta.title, title: meta.title, text: head ? textOf(head) : meta.description, ...codesOf(reference ? root : (head ?? root), 1) });
    for (const s of found) {
      const heading = s.querySelector("h2");
      heading?.remove();
      sections.push({ path: `${path}#${s.getAttribute("id")}`, page: meta.title, title: s.getAttribute("data-section"), text: textOf(s), ...(source ? {} : codesOf(s)) });
    }
  }

  // Every message and enum of the contracts can be found by its name and its fields.
  for (const file of proto.files) {
    for (const message of file.messages) {
      const fields = [...message.fields, ...message.oneofs.flatMap((o) => o.fields)].map((f) => f.name).join(", ");
      sections.push({ path: `/protobuf/${file.id}#msg-${message.name}`, page: file.name, title: message.name, text: clean(`${message.doc} Fields: ${fields || "none"}.`) });
    }
    for (const en of file.enums) {
      sections.push({ path: `/protobuf/${file.id}#enums`, page: file.name, title: en.name, text: clean(`${en.doc} Values: ${en.values.map((v) => v.name).join(", ")}.`) });
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const next = {
  outline: `${JSON.stringify(outline, null, 2)}\n`,
  index: `${JSON.stringify(sections, null, 1)}\n`,
};

if (check) {
  if (!before || before.outline !== next.outline || before.index !== next.index) {
    console.error("The docs index is out of date. Run: pnpm run index:generate");
    process.exit(1);
  }
  console.log(`Docs index is up to date (${sections.length} sections).`);
} else {
  writeFileSync(OUTLINE, next.outline);
  writeFileSync(INDEX, next.index);
  console.log(`Wrote ${sections.length} sections of ${Object.keys(outline.toc).length} pages.`);
}
