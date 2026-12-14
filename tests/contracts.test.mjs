import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const CONTRACTS_DIR = join(ROOT, "public", "contracts");
const GENERATED_DIR = join(ROOT, "src", "generated");

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

test("Contract SHA-256 integrity: every artifact in public/contracts/manifest.json matches exact bytes", () => {
  const manifestPath = join(CONTRACTS_DIR, "manifest.json");
  assert.ok(existsSync(manifestPath), "public/contracts/manifest.json must exist");
  const manifestRaw = readFileSync(manifestPath);
  const manifest = JSON.parse(manifestRaw.toString("utf8"));

  assert.equal(manifest.protoSchemaVersion, "eigna.v1");
  const entries = Object.entries(manifest.files ?? {});
  assert.ok(entries.length >= 15, `Expected at least 15 contract artifacts, got ${entries.length}`);

  for (const [relPath, spec] of entries) {
    const filePath = join(CONTRACTS_DIR, relPath);
    assert.ok(existsSync(filePath), `Missing synced contract artifact: ${relPath}`);
    const actual = sha256(readFileSync(filePath));
    assert.equal(actual, spec.sha256, `SHA-256 mismatch for ${relPath}`);
  }

  const syncMetadata = JSON.parse(readFileSync(join(CONTRACTS_DIR, "sync-metadata.json"), "utf8"));
  assert.equal(syncMetadata.manifestSha256, sha256(manifestRaw));
  assert.equal(syncMetadata.protoSchemaVersion, "eigna.v1");
});

test("REST API reference covers 100% of OpenAPI paths, operations, schemas, and 4 language snippets", () => {
  const openapi = JSON.parse(readFileSync(join(CONTRACTS_DIR, "eigna-public-rest.openapi.json"), "utf8"));
  const generated = JSON.parse(readFileSync(join(GENERATED_DIR, "rest-reference.json"), "utf8"));

  const expectedOps = [];
  for (const [path, pathItem] of Object.entries(openapi.paths)) {
    for (const method of ["get", "post", "put", "delete", "patch"]) {
      if (pathItem[method]) expectedOps.push(`${method.toUpperCase()} ${path}`);
    }
  }

  assert.equal(generated.stats.pathCount, Object.keys(openapi.paths).length);
  assert.equal(generated.stats.operationCount, expectedOps.length);
  assert.equal(generated.operations.length, expectedOps.length);
  assert.equal(generated.stats.schemaCount, Object.keys(openapi.components.schemas).length);
  assert.ok(generated.operations.length >= 40, `Expected full REST surface, got ${generated.operations.length}`);

  const actualOps = new Set(generated.operations.map((o) => `${o.method} ${o.path}`));
  for (const expected of expectedOps) {
    assert.ok(actualOps.has(expected), `Missing operation in rest-reference.json: ${expected}`);
  }

  for (const op of generated.operations) {
    assert.ok(op.examples.curl.includes("https://api.eigna.ai"), `Missing curl example for ${op.operationId}`);
    assert.ok(op.examples.typescript.includes("@eigna/sdk"), `Missing TS example for ${op.operationId}`);
    assert.ok(op.examples.python.includes("eigna_sdk"), `Missing Python example for ${op.operationId}`);
    assert.ok(op.examples.rust.includes("eigna_sdk"), `Missing Rust example for ${op.operationId}`);
    const segments = op.path.toLowerCase().split("/").filter(Boolean);
    assert.equal(segments.includes("admin"), false, `Admin route leaked: ${op.path}`);
    assert.equal(segments.includes("internal"), false, `Internal route leaked: ${op.path}`);
  }
});

test("WebSocket realtime reference covers 100% of /v1/ws channels and EventEnvelope contract", () => {
  const rtContract = JSON.parse(readFileSync(join(CONTRACTS_DIR, "eigna-realtime-contract.json"), "utf8"));
  const generated = JSON.parse(readFileSync(join(GENERATED_DIR, "realtime-reference.json"), "utf8"));

  assert.equal(generated.transport.url, "wss://api.eigna.ai/v1/ws");
  assert.equal(generated.stats.channelCount, rtContract.channels.length);
  assert.equal(generated.channels.length, rtContract.channels.length);
  assert.equal(generated.channels.length, 15);

  const generatedNames = new Set(generated.channels.map((c) => c.channel));
  for (const ch of rtContract.channels) {
    assert.ok(generatedNames.has(ch.channel), `Missing channel in realtime-reference.json: ${ch.channel}`);
  }

  for (const ch of generated.channels) {
    assert.ok(ch.snippets.rust.includes("decode_view"), `Rust buffa decode_view missing on ${ch.channel}`);
    assert.ok(ch.snippets.typescript.includes("wss://api.eigna.ai/v1/ws"), `TS snippet missing on ${ch.channel}`);
    assert.ok(ch.snippets.python.includes("wss://api.eigna.ai/v1/ws"), `Python snippet missing on ${ch.channel}`);
  }
});

test("Protobuf reference covers all 17 .proto files, downloads, and SHA-256 digests", () => {
  const manifest = JSON.parse(readFileSync(join(CONTRACTS_DIR, "manifest.json"), "utf8"));
  const generated = JSON.parse(readFileSync(join(GENERATED_DIR, "proto-reference.json"), "utf8"));

  const expectedProtos = Object.keys(manifest.files).filter((k) => k.endsWith(".proto")).sort();
  assert.ok(expectedProtos.length >= 17, `Expected at least 17 .proto files, got ${expectedProtos.length}`);
  assert.equal(generated.stats.protoFileCount, expectedProtos.length);
  assert.equal(generated.files.length, expectedProtos.length);
  assert.equal(generated.downloads.length, Object.keys(manifest.files).length + 1);

  for (const file of generated.files) {
    assert.equal(file.packageName, "eigna.v1");
    assert.equal(file.sha256, manifest.files[file.file].sha256);
    assert.ok(file.source.includes("package eigna.v1;"));
    assert.equal(file.downloadUrl, `/contracts/${file.file}`);
  }
});

test("Reference generator --check detects zero drift against committed contracts", () => {
  const out = execFileSync(process.execPath, [join(ROOT, "scripts", "generate-api-reference.mjs"), "--check"], {
    encoding: "utf8",
  });
  assert.ok(out.includes("Reference check PASS"));
});

test("sync-api-contracts.mjs fails closed on SHA-256 mismatch", () => {
  const tmp = mkdtempSync(join(tmpdir(), "eigna-docs-sync-test-"));
  const outDir = join(tmp, "out");
  try {
    mkdirSync(join(tmp, "proto", "eigna", "v1"), { recursive: true });
    writeFileSync(join(tmp, "eigna-public-rest.openapi.json"), '{"servers":[{"url":"https://api.eigna.ai"}],"paths":{}}');
    writeFileSync(join(tmp, "eigna-realtime.asyncapi.json"), '{"servers":{"production":{"host":"api.eigna.ai","pathname":"/v1/ws","protocol":"wss"}}}');
    writeFileSync(join(tmp, "eigna-realtime-contract.json"), '{"transport":{"protocol":"wss","host":"api.eigna.ai","path":"/v1/ws"},"channels":[]}');
    writeFileSync(join(tmp, "eigna-v1.binpb"), "dummy");
    writeFileSync(join(tmp, "proto", "eigna", "v1", "common.proto"), 'syntax = "proto3";\npackage eigna.v1;\n');
    writeFileSync(
      join(tmp, "manifest.json"),
      JSON.stringify({
        schemaVersion: "1.0.0",
        protoSchemaVersion: "eigna.v1",
        files: {
          "eigna-public-rest.openapi.json": { format: "openapi-3.1", sha256: "0".repeat(64) },
          "eigna-realtime.asyncapi.json": { format: "asyncapi-3.0", sha256: "0".repeat(64) },
          "eigna-realtime-contract.json": { format: "eigna-realtime-contract-v1", sha256: "0".repeat(64) },
          "eigna-v1.binpb": { format: "protobuf-file-descriptor-set", sha256: "0".repeat(64) },
          "proto/eigna/v1/common.proto": { format: "proto3", sha256: "0".repeat(64) },
        },
      }),
    );

    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [join(ROOT, "scripts", "sync-api-contracts.mjs"), "--backend-path", tmp, "--out", outDir],
          { stdio: "pipe" },
        ),
      /SHA-256 verification FAILED/,
    );
    assert.equal(existsSync(outDir), false, "Failed sync must not write partial output directory");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
