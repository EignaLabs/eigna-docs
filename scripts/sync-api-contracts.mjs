#!/usr/bin/env node
/**
 * Fail-closed contract synchronization from EignaLabs/eigna-backend (api/generated/).
 *
 * Modes:
 *   1. Local directory:
 *      node scripts/sync-api-contracts.mjs --backend-path /path/to/api/generated [--source-sha <sha>]
 *   2. GitHub API pull (CI automation):
 *      SYNC_READ_TOKEN=<token> node scripts/sync-api-contracts.mjs --ref main
 *
 * Guarantees:
 *   - Verifies SHA-256 digest of every file listed in manifest.json (fail-closed).
 *   - Enforces strict public API boundary (allowed hosts, allowed route prefixes,
 *     allowed WebSocket channel namespaces, and canonical eigna.v1 proto package).
 *   - Writes verified static artifacts to public/contracts/ and records deterministic
 *     public/contracts/sync-metadata.json with zero wall-clock drift.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const DEFAULT_OUT = join(ROOT, "public", "contracts");
const DEFAULT_REPO = "EignaLabs/eigna-backend";
const DEFAULT_BASE_PATH = "api/generated";
const REQUIRED_CORE_FILES = [
  "eigna-public-rest.openapi.json",
  "eigna-realtime.asyncapi.json",
  "eigna-realtime-contract.json",
  "eigna-v1.binpb",
];
const ALLOWED_REST_PATHS = new Set([
  "/mcp",
  "/v1/models",
  "/v1/chat/completions",
  "/v1/responses",
  "/v1/embeddings",
  "/v1/rerank",
  "/v1/audio/transcriptions",
  "/v1/images/generations",
  "/v1/videos",
  "/v1/videos/{id}",
  "/v1/bots/voice/duplex",
  "/v1/bots/voice/speech",
  "/v1/bots/voices",
  "/v1/bots/voices/clone",
  "/v1/documents",
  "/v1/documents/{id}",
  "/v1/documents/{id}/index",
  "/v1/rag/query",
  "/v1/usage",
  "/v1/meetings/notes",
  "/v1/meetings/notes/{note_id}",
]);
const ALLOWED_SECURITY_SCHEMES = new Set(["BearerAuth"]);
const ALLOWED_WS_CHANNELS = new Set([
  "organization.events",
  "organization.events.token",
  "organization.events.inference_progress",
  "organization.events.model_load",
  "session.control.subscribe",
  "session.control.subscribe_ack",
  "session.control.heartbeat",
  "session.control.error",
]);
const ALLOWED_PROTO_FILES = new Set([
  "proto/eigna/v1/annotations.proto",
  "proto/eigna/v1/audio_media.proto",
  "proto/eigna/v1/common.proto",
  "proto/eigna/v1/inference.proto",
  "proto/eigna/v1/mcp.proto",
  "proto/eigna/v1/rag.proto",
  "proto/eigna/v1/realtime.proto",
]);
const BLOCKED_PATH_SEGMENTS = new Set(["admin", "internal", "debug", "private", "swagger", "openapi.json"]);

function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function parseArgs(argv) {
  const opts = {
    backendPath: process.env.BACKEND_CONTRACTS_DIR || "",
    ref: process.env.BACKEND_REF || "main",
    repo: process.env.BACKEND_REPO || DEFAULT_REPO,
    sourceSha: process.env.BACKEND_SOURCE_SHA || "",
    outDir: DEFAULT_OUT,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg === "--backend-path") opts.backendPath = argv[++i] ?? "";
    else if (arg === "--ref") opts.ref = argv[++i] ?? "main";
    else if (arg === "--repo") opts.repo = argv[++i] ?? DEFAULT_REPO;
    else if (arg === "--source-sha") opts.sourceSha = argv[++i] ?? "";
    else if (arg === "--out") opts.outDir = resolve(argv[++i] ?? DEFAULT_OUT);
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node scripts/sync-api-contracts.mjs [--backend-path <dir> | --ref <git-ref>] [--repo <owner/name>] [--source-sha <sha>] [--out <dir>]",
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function assertSafeRelPath(relPath) {
  if (!relPath || relPath.startsWith("/") || relPath.includes("\\")) {
    throw new Error(`Unsafe manifest path: ${relPath}`);
  }
  const normalized = normalize(relPath);
  if (normalized.startsWith("..") || normalized.includes("/../")) {
    throw new Error(`Path traversal rejected in manifest: ${relPath}`);
  }
  return normalized;
}

async function fetchGitHubJson(url, token) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "eigna-docs-contract-sync/1.0",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}: ${await res.text()}`);
  }
  return res.json();
}

async function fetchGitHubFileBytes(repo, ref, repoPath, token) {
  const encodedPath = repoPath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  const url = `https://api.github.com/repos/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(ref)}`;
  const payload = await fetchGitHubJson(url, token);
  if (payload.encoding === "base64" && typeof payload.content === "string") {
    return Buffer.from(payload.content.replace(/\n/g, ""), "base64");
  }
  if (typeof payload.download_url === "string") {
    const rawRes = await fetch(payload.download_url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "User-Agent": "eigna-docs-contract-sync/1.0",
      },
    });
    if (!rawRes.ok) {
      throw new Error(`GitHub raw download ${rawRes.status} for ${repoPath}`);
    }
    return Buffer.from(await rawRes.arrayBuffer());
  }
  throw new Error(`Unsupported GitHub contents response for ${repoPath}`);
}

async function resolveGitHubCommitSha(repo, ref, token) {
  const url = `https://api.github.com/repos/${repo}/commits/${encodeURIComponent(ref)}`;
  const commit = await fetchGitHubJson(url, token);
  if (!commit.sha) {
    throw new Error(`Could not resolve commit SHA for ${repo}@${ref}`);
  }
  return commit.sha;
}

function validatePublicBoundary(artifacts) {
  const errors = [];

  // 1. Validate OpenAPI public surface
  const openapiRaw = artifacts.get("eigna-public-rest.openapi.json")?.toString("utf8");
  if (!openapiRaw) {
    errors.push("Missing eigna-public-rest.openapi.json");
  } else {
    const openapi = JSON.parse(openapiRaw);
    const servers = openapi.servers ?? [];
    if (servers.length === 0 || servers.some((s) => s.url !== "https://api.eigna.ai")) {
      errors.push(`OpenAPI servers must only reference https://api.eigna.ai (got ${JSON.stringify(servers)})`);
    }
    const paths = Object.keys(openapi.paths ?? {});
    if (paths.length === 0) errors.push("OpenAPI specification contains zero paths");
    const schemes = Object.keys(openapi.components?.securitySchemes ?? {});
    for (const scheme of schemes) {
      if (!ALLOWED_SECURITY_SCHEMES.has(scheme)) {
        errors.push(`OpenAPI exposes non-public security scheme: ${scheme}`);
      }
    }
    for (const p of paths) {
      const segments = p
        .toLowerCase()
        .split("/")
        .filter(Boolean);
      if (!ALLOWED_REST_PATHS.has(p)) {
        errors.push(`OpenAPI path outside public developer allowlist: ${p}`);
      }
      for (const seg of segments) {
        if (BLOCKED_PATH_SEGMENTS.has(seg)) {
          errors.push(`OpenAPI path contains blocked segment "${seg}": ${p}`);
        }
      }
      const pathItem = openapi.paths[p];
      for (const method of ["get", "post", "put", "delete", "patch"]) {
        const op = pathItem?.[method];
        if (!op) continue;
        if (op["x-internal"] === true || op["x-admin"] === true) {
          errors.push(`Non-public operation flag on ${method.toUpperCase()} ${p}`);
        }
      }
    }
  }

  // 2. Validate Realtime contract & AsyncAPI public surface
  const rtRaw = artifacts.get("eigna-realtime-contract.json")?.toString("utf8");
  if (!rtRaw) {
    errors.push("Missing eigna-realtime-contract.json");
  } else {
    const rt = JSON.parse(rtRaw);
    if (rt.transport?.protocol !== "wss" || rt.transport?.host !== "api.eigna.ai" || rt.transport?.path !== "/v1/ws") {
      errors.push(`Unexpected realtime transport: ${JSON.stringify(rt.transport)}`);
    }
    for (const ch of rt.channels ?? []) {
      const name = String(ch.channel ?? "");
      if (!ALLOWED_WS_CHANNELS.has(name)) {
        errors.push(`Realtime channel outside public developer allowlist: ${name}`);
      }
    }
  }

  const asyncRaw = artifacts.get("eigna-realtime.asyncapi.json")?.toString("utf8");
  if (!asyncRaw) {
    errors.push("Missing eigna-realtime.asyncapi.json");
  } else {
    const asyncapi = JSON.parse(asyncRaw);
    const prod = asyncapi.servers?.production;
    if (!prod || prod.host !== "api.eigna.ai" || prod.pathname !== "/v1/ws" || prod.protocol !== "wss") {
      errors.push(`Unexpected AsyncAPI server definition: ${JSON.stringify(asyncapi.servers)}`);
    }
  }

  // 3. Validate Protobuf files
  let protoCount = 0;
  for (const [relPath, bytes] of artifacts.entries()) {
    if (!relPath.endsWith(".proto")) continue;
    protoCount += 1;
    const text = bytes.toString("utf8");
    if (!ALLOWED_PROTO_FILES.has(relPath)) {
      errors.push(`${relPath}: proto file outside public developer allowlist`);
    }
    if (!/^\s*package\s+eigna\.v1\s*;/m.test(text)) {
      errors.push(`${relPath}: missing canonical "package eigna.v1;" declaration`);
    }
    for (const match of text.matchAll(/path:\s*"([^"]+)"/g)) {
      const route = match[1];
      if (!ALLOWED_REST_PATHS.has(route)) {
        errors.push(`${relPath}: route "${route}" outside public developer allowlist`);
      }
      const segments = route
        .toLowerCase()
        .split("/")
        .filter(Boolean);
      for (const seg of segments) {
        if (BLOCKED_PATH_SEGMENTS.has(seg)) {
          errors.push(`${relPath}: blocked route segment "${seg}" in annotation "${route}"`);
        }
      }
    }
  }
  if (protoCount === 0) {
    errors.push("No proto/eigna/v1/*.proto files present in manifest");
  }

  if (errors.length > 0) {
    throw new Error(`Public boundary validation FAILED (${errors.length} errors):\n  - ${errors.join("\n  - ")}`);
  }
}

async function loadArtifacts(opts) {
  const artifacts = new Map();
  let manifestBytes;
  let resolvedSha = opts.sourceSha;
  let sourceRef = opts.ref;

  if (opts.backendPath) {
    const sourceRoot = resolve(opts.backendPath);
    const manifestPath = join(sourceRoot, "manifest.json");
    if (!existsSync(manifestPath)) {
      throw new Error(`manifest.json not found under --backend-path ${sourceRoot}`);
    }
    manifestBytes = readFileSync(manifestPath);
    const manifest = JSON.parse(manifestBytes.toString("utf8"));
    const entries = Object.entries(manifest.files ?? {});
    if (entries.length === 0) {
      throw new Error("manifest.json lists zero contract files");
    }
    for (const [relPath] of entries) {
      const safeRel = assertSafeRelPath(relPath);
      const fullPath = join(sourceRoot, safeRel);
      if (!existsSync(fullPath)) {
        throw new Error(`Manifest file missing on disk: ${fullPath}`);
      }
      artifacts.set(safeRel, readFileSync(fullPath));
    }
    sourceRef = sourceRef || "local";
    return { manifestBytes, manifest, artifacts, sourceSha: resolvedSha || "local", sourceRef };
  }

  const token = process.env.SYNC_READ_TOKEN || process.env.EIGNA_CONTRACTS_SYNC_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("Provide --backend-path <dir> or set SYNC_READ_TOKEN / EIGNA_CONTRACTS_SYNC_TOKEN for GitHub API pull");
  }

  resolvedSha = resolvedSha || (await resolveGitHubCommitSha(opts.repo, opts.ref, token));
  manifestBytes = await fetchGitHubFileBytes(opts.repo, resolvedSha, `${DEFAULT_BASE_PATH}/manifest.json`, token);
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  const entries = Object.entries(manifest.files ?? {});
  if (entries.length === 0) {
    throw new Error("Remote manifest.json lists zero contract files");
  }
  for (const [relPath] of entries) {
    const safeRel = assertSafeRelPath(relPath);
    const bytes = await fetchGitHubFileBytes(opts.repo, resolvedSha, `${DEFAULT_BASE_PATH}/${safeRel}`, token);
    artifacts.set(safeRel, bytes);
  }
  return { manifestBytes, manifest, artifacts, sourceSha: resolvedSha, sourceRef };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { manifestBytes, manifest, artifacts, sourceSha, sourceRef } = await loadArtifacts(opts);

  if (manifest.protoSchemaVersion !== "eigna.v1") {
    throw new Error(`Unsupported protoSchemaVersion in manifest.json: ${manifest.protoSchemaVersion}`);
  }

  // Verify required core artifacts exist
  for (const requiredFile of REQUIRED_CORE_FILES) {
    if (!artifacts.has(requiredFile)) {
      throw new Error(`manifest.json missing required core artifact: ${requiredFile}`);
    }
  }

  // Fail-closed SHA-256 verification for every file listed in manifest.json
  const mismatches = [];
  for (const [relPath, entry] of Object.entries(manifest.files)) {
    const safeRel = assertSafeRelPath(relPath);
    const bytes = artifacts.get(safeRel);
    if (!bytes) {
      mismatches.push(`${safeRel}: file missing`);
      continue;
    }
    const actual = sha256Hex(bytes);
    const expected = String(entry.sha256 ?? "").toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(expected) || actual !== expected) {
      mismatches.push(`${safeRel}: expected sha256=${expected}, got ${actual}`);
    }
  }
  if (mismatches.length > 0) {
    throw new Error(`SHA-256 verification FAILED (${mismatches.length} mismatches):\n  - ${mismatches.join("\n  - ")}`);
  }

  // Strict public boundary guard
  validatePublicBoundary(artifacts);

  // Clean & write destination atomically
  rmSync(opts.outDir, { recursive: true, force: true });
  mkdirSync(opts.outDir, { recursive: true });
  writeFileSync(join(opts.outDir, "manifest.json"), manifestBytes);

  let protoFileCount = 0;
  for (const [relPath, bytes] of artifacts.entries()) {
    if (relPath.endsWith(".proto")) protoFileCount += 1;
    const dest = join(opts.outDir, relPath);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, bytes);
  }

  const syncMetadata = {
    sourceRepository: manifest.source?.repository ?? opts.repo,
    sourceBasePath: manifest.source?.basePath ?? DEFAULT_BASE_PATH,
    sourceRef,
    sourceSha,
    schemaVersion: manifest.schemaVersion ?? "1.0.0",
    protoSchemaVersion: manifest.protoSchemaVersion,
    manifestSha256: sha256Hex(manifestBytes),
    fileCount: artifacts.size + 1,
    protoFileCount,
  };
  writeFileSync(join(opts.outDir, "sync-metadata.json"), `${JSON.stringify(syncMetadata, null, 2)}\n`);

  console.log(
    `Synced ${artifacts.size + 1} verified contract files (${protoFileCount} .proto) from ${syncMetadata.sourceRepository}@${sourceSha} -> ${relative(ROOT, opts.outDir) || opts.outDir}`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
