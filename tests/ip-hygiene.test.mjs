import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SCANNED_EXTENSIONS = new Set([".mdx", ".jsx", ".json", ".svg", ".md", ".css"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "tests"]);

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectFiles(full, out);
    } else if (SCANNED_EXTENSIONS.has(extname(entry))) {
      out.push(full);
    }
  }
  return out.sort();
}

const PUBLIC_COPY_RULES = [
  { group: "public-copy", label: "beta", re: /\bbeta\b/i },
  { group: "public-copy", label: "connector", re: /\bconnectors?\b/i },
  { group: "public-copy", label: "integration", re: /\bintegrations?\b/i },
  { group: "public-copy", label: "CoWorker", re: /\bcoworkers?\b/i },
];

const PLACEHOLDER_RULES = [
  { label: "TODO", re: /\bTODO\b/ },
  { label: "FIXME", re: /\bFIXME\b/ },
  { label: "TBD", re: /\bTBD\b/ },
  { label: "Lorem ipsum", re: /lorem\s+ipsum/i },
];

const files = collectFiles(ROOT);

test("Docs coverage: repository contains documentation and figure snippet files", () => {
  assert.ok(files.length >= 15, `Expected at least 15 scanned files, found ${files.length}`);
});

test("Terminology hygiene: zero legacy or disallowed product copy", () => {
  const hits = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    const content = readFileSync(file, "utf8");
    for (const rule of PUBLIC_COPY_RULES) {
      const m = content.match(rule.re);
      if (m) {
        hits.push(`${rel}: [${rule.group}/${rule.label}] matched "${m[0]}"`);
      }
    }
  }
  assert.deepEqual(hits, [], `Terminology violations found:\n${hits.join("\n")}`);
});

test("Content hygiene: zero placeholder or TODO copy in documentation", () => {
  const hits = [];
  for (const file of files) {
    const ext = extname(file);
    if (ext !== ".mdx" && ext !== ".md") continue;
    const rel = relative(ROOT, file);
    const content = readFileSync(file, "utf8");
    for (const rule of PLACEHOLDER_RULES) {
      const m = content.match(rule.re);
      if (m) {
        hits.push(`${rel}: [${rule.label}] matched "${m[0]}"`);
      }
    }
  }
  assert.deepEqual(hits, [], `Placeholder copy found:\n${hits.join("\n")}`);
});

test("Prose hygiene: zero double dashes (--) in MDX and Markdown content", () => {
  const hits = [];
  for (const file of files) {
    const ext = extname(file);
    if (ext !== ".mdx" && ext !== ".md") continue;
    const rel = relative(ROOT, file);
    const lines = readFileSync(file, "utf8").split("\n");
    let inFrontmatter = false;
    lines.forEach((line, idx) => {
      if (idx === 0 && line.trim() === "---") {
        inFrontmatter = true;
        return;
      }
      if (inFrontmatter && line.trim() === "---") {
        inFrontmatter = false;
        return;
      }
      if (line.includes("--")) {
        hits.push(`${rel}:${idx + 1}: contains "--": ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(hits, [], `Double-dash violations found:\n${hits.join("\n")}`);
});

test("docs.json structure, Interference theme tokens, assets, and page coverage", () => {
  const docsJsonPath = join(ROOT, "docs.json");
  assert.ok(existsSync(docsJsonPath), "docs.json must exist");
  const docs = JSON.parse(readFileSync(docsJsonPath, "utf8"));

  assert.equal(docs.name, "Eigna");
  assert.equal(docs.theme, "mint");
  assert.equal(docs.background?.color?.dark?.toLowerCase(), "#0b0c10");
  assert.equal(docs.background?.color?.light?.toLowerCase(), "#f7f8fa");

  for (const asset of [docs.favicon, docs.logo?.light, docs.logo?.dark]) {
    assert.ok(typeof asset === "string" && asset.startsWith("/"), `Invalid asset path: ${asset}`);
    assert.ok(existsSync(join(ROOT, asset.slice(1))), `Missing asset file: ${asset}`);
  }

  const tabs = docs.navigation?.tabs ?? [];
  const tabNames = tabs.map((t) => t.tab);
  assert.deepEqual(tabNames, ["Architecture", "Security & Protocol", "API Reference", "Plugins & ACP"]);

  const pages = tabs.flatMap((t) => t.groups.flatMap((g) => g.pages));
  const expectedPages = [
    "introduction",
    "architecture/overview",
    "security/post-quantum",
    "security/zero-knowledge-vault",
    "security/privacy-firewall",
    "api-reference/quickstart",
    "architecture/acp",
    "architecture/plugins-mcp",
  ];
  for (const p of expectedPages) {
    assert.ok(pages.includes(p), `docs.json missing required page: ${p}`);
  }

  const pageSet = new Set(pages);
  for (const page of pages) {
    const mdxPath = join(ROOT, `${page}.mdx`);
    assert.ok(existsSync(mdxPath), `Page listed in docs.json does not exist: ${page}.mdx`);
    const text = readFileSync(mdxPath, "utf8");
    assert.ok(
      /^---\n[\s\S]*?title:\s*.+\n[\s\S]*?description:\s*.+\n---/m.test(text),
      `${page}.mdx missing YAML frontmatter title/description`,
    );

    // Verify all internal markdown/card links point to valid docs.json routes
    for (const match of text.matchAll(/(?:href="|]\()\/([a-z0-9/-]+)(?:[")])/g)) {
      const target = match[1];
      if (target.startsWith("snippets/") || target.startsWith("logo/")) continue;
      assert.ok(pageSet.has(target), `${page}.mdx links to unknown internal route /${target}`);
    }
  }
});

test("Interactive Mintlify JSX figures are self-contained, named-exported, theme-synced, and embedded in MDX", () => {
  const expectedSnippets = [
    { name: "FigureArchitecture", modes: 3, embeddedIn: ["introduction.mdx", "architecture/overview.mdx"] },
    { name: "FigurePqVault", modes: 3, embeddedIn: ["security/post-quantum.mdx", "security/zero-knowledge-vault.mdx"] },
    { name: "FigurePrivacyFirewall", modes: 3, embeddedIn: ["security/privacy-firewall.mdx"] },
  ];

  for (const spec of expectedSnippets) {
    const jsxPath = join(ROOT, "snippets", `${spec.name}.jsx`);
    assert.ok(existsSync(jsxPath), `Missing snippet ${spec.name}.jsx`);
    const code = readFileSync(jsxPath, "utf8");
    assert.ok(code.includes(`export const ${spec.name} = () =>`), `${spec.name}.jsx must use named export`);
    assert.ok(!code.includes("export default"), `${spec.name}.jsx must not use export default (Mintlify constraint)`);
    assert.ok(!/^\s*import\s+/m.test(code), `${spec.name}.jsx must be self-contained with zero external imports`);
    assert.ok(code.includes("<svg") && code.includes("viewBox="), `${spec.name}.jsx must render inline vector SVG`);
    assert.ok(code.includes("MutationObserver"), `${spec.name}.jsx must sync dark and light themes via MutationObserver`);
    assert.ok(code.includes("ef-inspector") && code.includes("ef-tabs"), `${spec.name}.jsx must include interactive mode tabs and live wire inspector`);
    assert.ok(!code.includes("dangerouslySetInnerHTML"), `${spec.name}.jsx should emit clean reactive JSX without raw HTML blobs`);

    for (const mdx of spec.embeddedIn) {
      const mdxText = readFileSync(join(ROOT, mdx), "utf8");
      assert.ok(
        mdxText.includes(`import { ${spec.name} } from "/snippets/${spec.name}.jsx"`),
        `${mdx} must import ${spec.name}`,
      );
      assert.ok(mdxText.includes(`<${spec.name} />`), `${mdx} must render <${spec.name} />`);
    }
  }
});
