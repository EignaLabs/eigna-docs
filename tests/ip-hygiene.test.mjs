import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SCANNED_EXTENSIONS = new Set([".mdx", ".md", ".jsx", ".tsx", ".ts", ".js", ".mjs", ".json", ".svg", ".css", ".html", ".proto"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "tests"]);

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (relative(ROOT, full) === "figures/dist") continue;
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

test("Repository coverage: contains React docs source, figures, and static assets", () => {
  assert.ok(files.length >= 20, `Expected at least 20 scanned files, found ${files.length}`);
});

test("Terminology hygiene: zero legacy or disallowed product copy", () => {
  const hits = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    // Server code is not copy: the model SDK names its endpoints itself.
    if (rel.startsWith("api/")) continue;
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
    if (ext !== ".md" && ext !== ".mdx" && ext !== ".tsx") continue;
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

test("Prose hygiene: zero double dashes (--) in Markdown documentation", () => {
  const hits = [];
  for (const file of files) {
    const ext = extname(file);
    if (ext !== ".md" && ext !== ".mdx") continue;
    const rel = relative(ROOT, file);
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, idx) => {
      if (line.includes("--")) {
        hits.push(`${rel}:${idx + 1}: contains "--": ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(hits, [], `Double-dash violations found:\n${hits.join("\n")}`);
});

test("Zero Mintlify remnants: obsolete docs.json and Mintlify CLI references are removed", () => {
  assert.equal(existsSync(join(ROOT, "docs.json")), false, "Legacy docs.json must be removed");
  assert.equal(existsSync(join(ROOT, "snippets")), false, "Legacy snippets/ directory must be removed");
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const pkgText = JSON.stringify(pkg);
  assert.equal(/mintlify|mint\s+broken-links/i.test(pkgText), false, "package.json must not reference Mintlify");
});

test("Deployment config and brand assets are present and valid", () => {
  for (const asset of ["public/favicon.svg", "public/logo/dark.svg", "public/logo/light.svg"]) {
    assert.ok(existsSync(join(ROOT, asset)), `Missing required static asset: ${asset}`);
  }

  const hostingConfigFile = readdirSync(ROOT).find(
    (name) => name.endsWith(".json") && name !== "package.json" && name !== "tsconfig.json",
  );
  assert.ok(hostingConfigFile, "Static Vite hosting configuration JSON must exist at repository root");
  const deployConfig = JSON.parse(readFileSync(join(ROOT, hostingConfigFile), "utf8"));
  assert.equal(deployConfig.framework, "vite");
  assert.equal(deployConfig.installCommand, "pnpm install --frozen-lockfile");
  assert.equal(deployConfig.buildCommand, "pnpm run build");
  assert.equal(deployConfig.outputDirectory, "dist");
  assert.equal(deployConfig.cleanUrls, true);
  // Every page is prerendered, so an address that is not a page must answer 404 with the 404 page, never the start page.
  assert.ok(
    !(deployConfig.rewrites ?? []).some((r) => r.destination === "/"),
    "No catch-all rewrite to /: unknown addresses must return 404, not the start page with 200",
  );
  assert.ok(readFileSync(join(ROOT, "scripts", "prerender.mjs"), "utf8").includes('"404.html"'), "The prerenderer must write dist/404.html");
  for (const source of ["/rest", "/rest/:path*"]) {
    assert.ok(
      (deployConfig.redirects ?? []).some((r) => r.source === source && r.destination.startsWith("/api-reference") && r.permanent),
      `Permanent redirect required for the /rest alias: ${source}`,
    );
  }
  assert.ok(
    deployConfig.headers.some((h) => h.source === "/contracts/:path*"),
    "Cache-Control header for /contracts/:path* required",
  );
});

test("The three 3D figures have words, modes and a stage that works without WebGL", () => {
  const figures = { FigureArchitecture: "architecture", FigurePqVault: "vault", FigurePrivacyFirewall: "firewall" };
  for (const [name, scene] of Object.entries(figures)) {
    const code = readFileSync(join(ROOT, "src", "components", "figures", `${name}.tsx`), "utf8");
    assert.ok(code.includes(`export function ${name}()`), `${name}.tsx must export ${name}`);
    assert.ok(code.includes(`@/components/three/${scene}`), `${name}.tsx must load its own scene`);
    assert.ok(existsSync(join(ROOT, "src", "components", "three", `${scene}.ts`)), `Missing scene: ${scene}.ts`);
    assert.ok(/description="[^"]{60,}"/.test(code), `${name}.tsx must describe its picture in words`);
    assert.equal((code.match(/\bnote: "/g) ?? []).length, 3, `${name}.tsx must explain its three modes`);
  }
  const shared = readFileSync(join(ROOT, "src", "components", "three", "SceneFigure.tsx"), "utf8");
  assert.ok(shared.includes('role="tablist"') && shared.includes('setState("flat")') && shared.includes("setTheme"), "SceneFigure.tsx must offer modes, both themes and a flat fallback");
});

test("Platform guides, safety ablation, and /rest route alias are wired in routes and pages", () => {
  const routesSrc = readFileSync(join(ROOT, "src", "lib", "routes.ts"), "utf8");
  const appSrc = readFileSync(join(ROOT, "src", "App.tsx"), "utf8");
  const platformSrc = readFileSync(join(ROOT, "src", "pages", "PlatformGuidesPage.tsx"), "utf8");
  const securitySrc = readFileSync(join(ROOT, "src", "pages", "SecurityPage.tsx"), "utf8");

  const expectedRoutes = [
    "/getting-started",
    "/cli",
    "/architecture/specialist-models",
    "/architecture/cloud-bots",
    "/architecture/plans",
    "/security/safety-ablation",
  ];
  for (const route of expectedRoutes) {
    assert.ok(routesSrc.includes(`"${route}"`), `Missing route in src/lib/routes.ts: ${route}`);
  }
  assert.ok(routesSrc.includes('p === "/rest"'), "Missing /rest route alias in src/lib/routes.ts");
  assert.ok(appSrc.includes("PlatformGuidesPage"), "App.tsx must render PlatformGuidesPage");
  assert.ok(appSrc.includes("CliPage"), "App.tsx must render CliPage");
  const cliSrc = readFileSync(join(ROOT, "src", "pages", "CliPage.tsx"), "utf8");
  assert.ok(cliSrc.includes("eigna auth token"), "CliPage.tsx must document eigna auth token");
  assert.ok(cliSrc.includes("https://api.eigna.ai/acp"), "CliPage.tsx must document hosted ACP");
  assert.ok(platformSrc.includes("X-Eigna-Direct-Specialist: 1"), "Specialist guide must document X-Eigna-Direct-Specialist: 1");
  assert.ok(platformSrc.includes("Orchestrator Bot"), "Getting Started guide must document Orchestrator Bot");
  assert.ok(securitySrc.includes('"/security/safety-ablation"'), "SecurityPage.tsx must render /security/safety-ablation");
});

test("TSX prose hygiene: zero double-dash or em-dash prose separators in documentation pages", () => {
  const hits = [];
  for (const file of files) {
    if (extname(file) !== ".tsx") continue;
    const rel = relative(ROOT, file);
    if (!rel.startsWith("src/pages/")) continue;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, idx) => {
      if (/\s--\s/.test(line)) {
        hits.push(`${rel}:${idx + 1}: contains prose "--": ${line.trim()}`);
      }
      if (line.includes("\u2014")) {
        hits.push(`${rel}:${idx + 1}: contains em dash "—": ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(hits, [], `Prose dash violations found in TSX pages:\n${hits.join("\n")}`);
});

test("Interference v1.0 brand tokens, sentence-case navigation, and Bots ACP/MCP/API guides are enforced", () => {
  const css = readFileSync(join(ROOT, "src", "index.css"), "utf8").toLowerCase();
  for (const hex of ["#0d0e10", "#1b1d21", "#f2f3f5", "#6b7079", "#9db6cc", "#93ada4", "#b9a68c", "#c08e85"]) {
    assert.ok(css.includes(hex), `Missing Interference v1.0 brand token ${hex} in src/index.css`);
  }

  const sidebar = readFileSync(join(ROOT, "src", "components", "layout", "Sidebar.tsx"), "utf8");
  const topNav = readFileSync(join(ROOT, "src", "components", "layout", "TopNav.tsx"), "utf8");
  assert.equal(/\buppercase\b/.test(sidebar), false, "Sidebar labels must use sentence case (no uppercase utility)");
  assert.equal(/\buppercase\b/.test(topNav), false, "TopNav labels must use sentence case (no uppercase utility)");

  const archSrc = readFileSync(join(ROOT, "src", "pages", "ArchitecturePage.tsx"), "utf8");
  const restSrc = readFileSync(join(ROOT, "src", "pages", "RestApiPage.tsx"), "utf8");
  const sdksSrc = readFileSync(join(ROOT, "src", "pages", "SdksPage.tsx"), "utf8");
  for (const token of ["acp.sock", "17945", "eigna/factory", "computer.screen", "2025-03-26", "POST https://api.eigna.ai/mcp", "destructiveHint"]) {
    assert.ok(archSrc.includes(token), `ArchitecturePage.tsx must document ${token}`);
  }
  assert.ok(restSrc.includes("/v1/meetings/notes"), "RestApiPage.tsx must document /v1/meetings/notes");
  assert.ok(sdksSrc.includes("client.operations"), "SdksPage.tsx must match the published SDK client.operations API");
});

test("Public security posture: zero wire-level cryptographic schematics or non-public auth headers", () => {
  const forbidden = [
    { label: "custom PQ wire header", re: /X-Eigna-PQ-/i },
    { label: "low-level wire cipher parameter", re: /\b(?:ml-?kem-?1024|ml-?dsa-?87|x25519|ed25519|hkdf-sha-384)\b/i },
    { label: "canonical digest schematic", re: /EIGNA_ERR_|api-key-pop|\bu64_be\b/ },
    { label: "non-public auth scheme", re: /\b(?:PqPopAuth|SessionCookieAuth)\b/ },
  ];
  const hits = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    const content = readFileSync(file, "utf8");
    for (const rule of forbidden) {
      const m = content.match(rule.re);
      if (m) {
        hits.push(`${rel}: [${rule.label}] matched "${m[0]}"`);
      }
    }
  }
  assert.deepEqual(hits, [], `Security posture leaks found:\n${hits.join("\n")}`);
});

test("Private repository hygiene: zero links or references to private EignaLabs/eigna-sdks or EignaLabs/eigna-cli repositories", () => {
  const forbidden = [
    { label: "private SDK repo URL", re: /github\.com\/EignaLabs\/eigna-sdks/i },
    { label: "private SDK repo slug", re: /\bEignaLabs\/eigna-sdks\b/i },
    { label: "private SDK repo name", re: /\beigna-sdks\b/i },
    { label: "private CLI repo URL", re: /(?:github\.com|raw\.githubusercontent\.com)\/EignaLabs\/eigna-cli/i },
    { label: "private CLI repo slug", re: /\bEignaLabs\/eigna-cli\b/i },
  ];
  const distDir = join(ROOT, "dist");
  const distFiles = existsSync(distDir) ? collectFiles(distDir) : [];
  const hits = [];
  for (const file of [...files, ...distFiles]) {
    const rel = relative(ROOT, file);
    const content = readFileSync(file, "utf8");
    for (const rule of forbidden) {
      const m = content.match(rule.re);
      if (m) {
        hits.push(`${rel}: [${rule.label}] matched "${m[0]}"`);
      }
    }
  }
  assert.deepEqual(hits, [], `Private repository references found:\n${hits.join("\n")}`);
});

test("Brand: one typeface, no interface monospace, no dot separators, no icon packages", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const packages = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  assert.deepEqual(packages.filter((name) => name.startsWith("@fontsource")), ["@fontsource-variable/onest"]);
  assert.equal(packages.includes("lucide-react"), false, "Icons come from src/components/icons (Eigna Line)");
  const hits = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    if (!rel.startsWith("src/") || rel.startsWith("src/generated/") || !/\.(tsx?|css)$/.test(rel)) continue;
    const code = readFileSync(file, "utf8");
    if (/\bfont-mono\b|--font-mono\b/.test(code)) hits.push(`${rel}: monospace outside of code blocks`);
    if (/\u00b7|\u2022/.test(code.replace(/\/(?:[^/\n\\]|\\.)+\/[a-z]*/g, ""))) hits.push(`${rel}: dot separator`);
    if (/\b(?:Inter|Geist|Roboto|Poppins|Manrope|Satoshi)\b/.test(code)) hits.push(`${rel}: foreign typeface`);
  }
  assert.deepEqual(hits, []);
});

test("Every page has a title and a description that fit a search result", () => {
  const outline = JSON.parse(readFileSync(join(ROOT, "src", "generated", "outline.json"), "utf8"));
  const pages = Object.keys(outline.toc);
  assert.equal(pages.length, 17 + outline.operations.length + outline.channels.length + outline.protos.length);
  const routes = readFileSync(join(ROOT, "src", "lib", "routes.ts"), "utf8");
  for (const [, text] of routes.matchAll(/^\s+description: "([^"]+)"/gm)) assert.ok(text.length <= 165, `Too long for a search result: ${text}`);
});
