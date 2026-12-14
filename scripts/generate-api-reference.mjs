#!/usr/bin/env node
/**
 * Deterministically compiles public/contracts/* into static JSON data consumed
 * by the Eigna Docs React portal:
 *   - src/generated/rest-reference.json
 *   - src/generated/realtime-reference.json
 *   - src/generated/proto-reference.json
 *
 * Usage:
 *   node scripts/generate-api-reference.mjs [--contracts-dir <dir>] [--out-dir <dir>] [--check]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const DEFAULT_CONTRACTS_DIR = join(ROOT, "public", "contracts");
const DEFAULT_OUT_DIR = join(ROOT, "src", "generated");

const TAG_ORDER = [
  "Inference",
  "Models",
  "Bots & Voice",
  "Bot Routines",
  "Cloud VMs",
  "MCP & Plugins",
  "Plugin OAuth",
  "Audio & Media",
  "RAG & Documents",
  "Collector & Auto-Learning",
  "Billing",
  "Onboarding",
  "Compute",
  "Devices & Relay",
  "Zero-Knowledge Vault",
  "Settings",
  "Feedback",
  "Platform",
];

function parseArgs(argv) {
  const opts = {
    contractsDir: DEFAULT_CONTRACTS_DIR,
    outDir: DEFAULT_OUT_DIR,
    check: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg === "--contracts-dir") opts.contractsDir = resolve(argv[++i] ?? DEFAULT_CONTRACTS_DIR);
    else if (arg === "--out-dir") opts.outDir = resolve(argv[++i] ?? DEFAULT_OUT_DIR);
    else if (arg === "--check") opts.check = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function toKebabSlug(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function toSnakeCase(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

function toPascalCase(value) {
  return String(value)
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function stripJsonRefName(ref) {
  if (typeof ref !== "string") return "";
  const idx = ref.lastIndexOf("/");
  return idx >= 0 ? ref.slice(idx + 1) : ref;
}

/**
 * Normalizes a schema node without duplicating referenced definitions;
 * references remain lightweight `ref` pointers resolved on demand via `schemas`.
 */
function normalizeSchemaNode(schema) {
  if (!schema || typeof schema !== "object") {
    return { type: "unknown" };
  }
  if (schema.$ref) {
    return {
      type: "ref",
      ref: stripJsonRefName(schema.$ref),
      description: schema.description || undefined,
    };
  }
  if (Array.isArray(schema.allOf) && schema.allOf.length > 0) {
    const inner = normalizeSchemaNode(schema.allOf[0]);
    return {
      ...inner,
      description: schema.description || inner.description || undefined,
    };
  }
  if (Array.isArray(schema.oneOf) && schema.oneOf.length > 0) {
    return {
      type: "oneOf",
      description: schema.description || undefined,
      variants: schema.oneOf.map((v) => normalizeSchemaNode(v)),
    };
  }
  if (Array.isArray(schema.anyOf) && schema.anyOf.length > 0) {
    return {
      type: "anyOf",
      description: schema.description || undefined,
      variants: schema.anyOf.map((v) => normalizeSchemaNode(v)),
    };
  }

  const baseType = Array.isArray(schema.type)
    ? schema.type.join(" | ")
    : schema.type || (schema.properties ? "object" : "any");
  const node = {
    type: baseType,
    format: schema.format || undefined,
    description: schema.description || undefined,
    enum: Array.isArray(schema.enum) ? schema.enum : undefined,
    minimum: typeof schema.minimum === "number" ? schema.minimum : undefined,
    maximum: typeof schema.maximum === "number" ? schema.maximum : undefined,
    nullable: schema.nullable === true ? true : undefined,
  };

  if (baseType === "array" && schema.items) {
    node.items = normalizeSchemaNode(schema.items);
  }

  if (schema.properties && typeof schema.properties === "object") {
    const reqSet = new Set(Array.isArray(schema.required) ? schema.required : []);
    node.properties = Object.entries(schema.properties).map(([propName, propSchema]) => ({
      name: propName,
      required: reqSet.has(propName),
      schema: normalizeSchemaNode(propSchema),
    }));
  } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
    node.additionalProperties = normalizeSchemaNode(schema.additionalProperties);
  }

  return node;
}

function buildNormalizedSchemas(rawSchemas) {
  const out = {};
  for (const name of Object.keys(rawSchemas ?? {}).sort()) {
    out[name] = normalizeSchemaNode(rawSchemas[name]);
  }
  return out;
}

/**
 * Synthesizes a clean deterministic example JSON value using the normalized schema table.
 */
function sampleFromNormalized(node, schemas, fieldName = "", depth = 0, seen = new Set()) {
  if (!node || depth > 4) return {};
  if (node.type === "ref" && node.ref) {
    if (seen.has(node.ref) || !schemas[node.ref]) return {};
    const next = new Set(seen);
    next.add(node.ref);
    return sampleFromNormalized(schemas[node.ref], schemas, fieldName || node.ref, depth + 1, next);
  }
  if (Array.isArray(node.enum) && node.enum.length > 0) return node.enum[0];
  const lower = fieldName.toLowerCase();

  if (node.type === "oneOf" || node.type === "anyOf") {
    return node.variants?.[0] ? sampleFromNormalized(node.variants[0], schemas, fieldName, depth + 1, seen) : {};
  }
  if (node.type === "object" || Array.isArray(node.properties)) {
    const out = {};
    const props = node.properties ?? [];
    const selected =
      props.filter((p) => p.required).length > 0
        ? props.filter((p) => p.required || depth === 0).slice(0, depth === 0 ? 6 : 4)
        : props.slice(0, depth === 0 ? 5 : 3);
    for (const prop of selected) {
      out[prop.name] = sampleFromNormalized(prop.schema, schemas, prop.name, depth + 1, seen);
    }
    return out;
  }
  if (node.type === "array") {
    if (lower === "messages") {
      return [{ role: "user", content: "Summarize our latest deployment checklist." }];
    }
    if (lower === "documents") {
      return ["Post-quantum key agreement combines X25519 with ML-KEM-1024."];
    }
    if (lower === "channels") {
      return ["organization.events"];
    }
    return node.items ? [sampleFromNormalized(node.items, schemas, fieldName, depth + 1, seen)] : [];
  }
  if (node.type === "boolean") {
    if (lower.includes("stream")) return false;
    return true;
  }
  if (node.type === "integer" || node.type === "number") {
    if (lower.includes("temperature")) return 0.2;
    if (lower.includes("limit") || lower.includes("top_k") || lower.includes("top_n")) return 10;
    if (lower.includes("max_tokens")) return 512;
    if (lower.includes("sequence")) return 42;
    if (lower.includes("timestamp") || lower === "created") return 1764892800;
    if (lower.includes("score") || lower.includes("rate")) return 1.0;
    return node.type === "number" ? 0.5 : 1;
  }
  if (node.type === "string") {
    if (lower === "object") return "eigna.object";
    if (lower === "model" || lower === "model_id") return "eigna://org/acme_01/model/coding-v1";
    if (lower === "org_id") return "org_acme_01";
    if (lower === "device_id") return "dev_01j9abc001";
    if (lower === "machine_id") return "gpu_01j9mach01";
    if (lower === "record_id") return "rec_01j9vlt001";
    if (lower === "plugin_id") return "issue-tracker";
    if (lower === "id" || lower.endsWith("_id")) return "id_01j9eigna001";
    if (lower.includes("uri")) return "eigna://vault/vlt-org-primary";
    if (lower.includes("url")) return "https://docs.example.com/security";
    if (lower.includes("sha256") || lower.includes("digest") || lower.includes("fingerprint")) {
      return "8f3c2a19d4e701ab4c5f9b81e2d34a70c9e8b7a6543210fedcba9876543210ab";
    }
    if (lower.includes("question") || lower.includes("query") || lower.includes("prompt") || lower.includes("input")) {
      return "How does Eigna verify replay-safe Proof-of-Possession headers?";
    }
    if (lower.includes("content") || lower.includes("text")) {
      return "Encrypted payloads are verified before decapsulation.";
    }
    if (lower.includes("role")) return "user";
    if (lower.includes("suite")) return "eigna-v1";
    if (lower.includes("version")) return "v1";
    if (lower.includes("created_at") || lower.includes("updated_at") || lower.includes("timestamp") || lower.endsWith("_at")) {
      return "2026-12-05T18:00:00Z";
    }
    if (lower.includes("date")) return "2026-12-05";
    if (lower.includes("status")) return "ready";
    if (lower.includes("method")) return "tools/list";
    if (lower.includes("jsonrpc")) return "2.0";
    if (lower.includes("base64") || lower.includes("ciphertext") || lower.includes("signature") || lower.includes("pk") || lower.includes("nonce")) {
      return "<base64url>";
    }
    return "example";
  }
  return "example";
}

function samplePathParam(name) {
  const lower = name.toLowerCase();
  if (lower === "record_id") return "rec_01j9vlt001";
  if (lower === "device_id") return "dev_01j9abc001";
  if (lower === "machine_id") return "gpu_01j9mach01";
  if (lower === "plugin_id") return "issue-tracker";
  if (lower === "bot_id") return "bot_orchestrator";
  if (lower === "routine_id") return "rtn_daily_brief";
  if (lower === "channel") return "telegram";
  if (lower === "provider") return "google";
  if (lower === "id") return "doc_01j9rag001";
  return `example_${lower}`;
}

function buildRestExamples(op) {
  let concretePath = op.path;
  for (const p of op.parameters.filter((param) => param.in === "path")) {
    concretePath = concretePath.replace(`{${p.name}}`, samplePathParam(p.name));
  }
  const queryParams = op.parameters.filter((param) => param.in === "query");
  const querySuffix =
    queryParams.length > 0
      ? `?${queryParams.slice(0, 2).map((q) => `${q.name}=${encodeURIComponent(String(q.example))}`).join("&")}`
      : "";
  const fullUrl = `https://api.eigna.ai${concretePath}${querySuffix}`;
  const hasBody = Boolean(op.requestBody?.example);
  const bodyJson = hasBody ? JSON.stringify(op.requestBody.example, null, 2) : "";

  const authSchemes = op.security;
  const usesBearer = authSchemes.includes("BearerAuth");
  const usesPq = authSchemes.includes("PqPopAuth");
  const usesSession = authSchemes.includes("SessionCookieAuth") && !usesBearer && !usesPq;

  // 1. cURL
  const curlLines = [`curl -X ${op.method} "${fullUrl}"`];
  if (usesBearer) {
    curlLines.push(`  -H "Authorization: Bearer $EIGNA_API_KEY"`);
  } else if (usesPq) {
    curlLines.push(`  -H "X-Eigna-PQ-Auth: eigna-pq1"`);
    curlLines.push(`  -H "X-Eigna-PQ-Key-Id: $EIGNA_KEY_ID"`);
    curlLines.push(`  -H "X-Eigna-PQ-Timestamp: $EIGNA_TS"`);
    curlLines.push(`  -H "X-Eigna-PQ-Nonce: $EIGNA_NONCE"`);
    curlLines.push(`  -H "X-Eigna-PQ-Signature: $EIGNA_POP_SIG"`);
  } else if (usesSession) {
    curlLines.push(`  -H "Cookie: eigna_session=$EIGNA_SESSION_COOKIE"`);
    if (op.method !== "GET") {
      curlLines.push(`  -H "Origin: https://app.eigna.ai"`);
    }
  }
  if (hasBody) {
    curlLines.push(`  -H "Content-Type: application/json"`);
    curlLines.push(`  -d '${JSON.stringify(op.requestBody.example)}'`);
  }
  const curl = curlLines.join(" \\\n");

  // 2. TypeScript (@eigna/sdk)
  const pathParams = op.parameters.filter((param) => param.in === "path");
  const tsArgs = [];
  if (pathParams.length > 0) {
    const entries = pathParams
      .map((p) => `    ${p.name}: ${JSON.stringify(samplePathParam(p.name))},`)
      .join("\n");
    tsArgs.push(`  path: {\n${entries}\n  },`);
  }
  if (queryParams.length > 0) {
    const entries = queryParams
      .slice(0, 2)
      .map((q) => `    ${q.name}: ${JSON.stringify(q.example)},`)
      .join("\n");
    tsArgs.push(`  query: {\n${entries}\n  },`);
  }
  if (hasBody) {
    const indented = bodyJson.split("\n").map((line, i) => (i === 0 ? line : `  ${line}`)).join("\n");
    tsArgs.push(`  body: ${indented},`);
  }
  const tsCall =
    tsArgs.length > 0
      ? `const result = await client.operations.${op.operationId}({\n${tsArgs.join("\n")}\n});`
      : `const result = await client.operations.${op.operationId}();`;
  const typescript = [
    `import { EignaClient } from "@eigna/sdk";`,
    ``,
    `const client = new EignaClient({`,
    `  baseUrl: "https://api.eigna.ai",`,
    usesPq && !usesBearer
      ? `  pqAuthHeader: process.env.EIGNA_PQ_AUTH!,`
      : `  apiKey: process.env.EIGNA_API_KEY!,`,
    `});`,
    ``,
    tsCall,
    `console.log(result);`,
  ].join("\n");

  // 3. Python (eigna_sdk)
  const pyMethodName = toSnakeCase(op.operationId);
  const pyArgs = [];
  if (pathParams.length > 0) {
    const entries = pathParams
      .map((p) => `${JSON.stringify(p.name)}: ${JSON.stringify(samplePathParam(p.name))}`)
      .join(", ");
    pyArgs.push(`    path_params={${entries}},`);
  }
  if (queryParams.length > 0) {
    const entries = queryParams
      .slice(0, 2)
      .map((q) => `${JSON.stringify(q.name)}: ${JSON.stringify(q.example)}`)
      .join(", ");
    pyArgs.push(`    params={${entries}},`);
  }
  if (hasBody) {
    const pyBody = bodyJson
      .replace(/\btrue\b/g, "True")
      .replace(/\bfalse\b/g, "False")
      .replace(/\bnull\b/g, "None")
      .split("\n")
      .map((line, i) => (i === 0 ? line : `    ${line}`))
      .join("\n");
    pyArgs.push(`    json_body=${pyBody},`);
  }
  const pyCall =
    pyArgs.length > 0
      ? `result = client.operations.${pyMethodName}(\n${pyArgs.join("\n")}\n)`
      : `result = client.operations.${pyMethodName}()`;
  const python = [
    `import os`,
    `from eigna_sdk import EignaClient`,
    ``,
    `client = EignaClient(`,
    `    base_url="https://api.eigna.ai",`,
    usesPq && !usesBearer
      ? `    pq_auth_header=os.environ["EIGNA_PQ_AUTH"],`
      : `    api_key=os.environ["EIGNA_API_KEY"],`,
    `)`,
    ``,
    pyCall,
    `print(result)`,
  ].join("\n");

  // 4. Rust (eigna_sdk + buffa)
  const rsMethod = toSnakeCase(op.operationId);
  const rsParamLines = [];
  if (pathParams.length > 0) {
    for (const p of pathParams) {
      rsParamLines.push(
        `    params.path_params.insert(${JSON.stringify(p.name)}.into(), ${JSON.stringify(samplePathParam(p.name))}.into());`,
      );
    }
  }
  if (queryParams.length > 0) {
    for (const q of queryParams.slice(0, 2)) {
      rsParamLines.push(
        `    params.query.push((${JSON.stringify(q.name)}.into(), ${JSON.stringify(String(q.example))}.into()));`,
      );
    }
  }
  if (hasBody) {
    rsParamLines.push(`    params.body = Some(serde_json::json!(${JSON.stringify(op.requestBody.example)}));`);
  }
  const rsMut = rsParamLines.length > 0 ? "mut " : "";
  const rust = [
    `use eigna_sdk::{EignaClient, EignaClientConfig, OperationCallParams};`,
    ``,
    `#[tokio::main]`,
    `async fn main() -> Result<(), Box<dyn std::error::Error>> {`,
    `    let client = EignaClient::new(EignaClientConfig {`,
    usesPq && !usesBearer
      ? `        pq_auth_header: Some(std::env::var("EIGNA_PQ_AUTH")?),`
      : `        bearer_token: Some(std::env::var("EIGNA_API_KEY")?),`,
    `        ..Default::default()`,
    `    });`,
    `    let ${rsMut}params = OperationCallParams::default();`,
    ...rsParamLines,
    `    let resp = client.operations().${rsMethod}(params).await?;`,
    `    println!("{resp}");`,
    `    Ok(())`,
    `}`,
  ].join("\n");

  return { curl, typescript, python, rust };
}

function buildRestReference(openapi) {
  const schemas = buildNormalizedSchemas(openapi.components?.schemas ?? {});
  const operations = [];

  for (const [path, pathItem] of Object.entries(openapi.paths ?? {})) {
    for (const method of ["get", "post", "put", "delete", "patch"]) {
      const op = pathItem?.[method];
      if (!op) continue;

      const tag = op.tags?.[0] ?? "Platform";
      const security = Array.isArray(op.security)
        ? [...new Set(op.security.flatMap((entry) => Object.keys(entry)))]
        : [];
      const parameters = (op.parameters ?? []).map((param) => {
        const schema = normalizeSchemaNode(param.schema ?? { type: "string" });
        const example =
          param.in === "path"
            ? samplePathParam(param.name)
            : sampleFromNormalized(schema, schemas, param.name);
        return {
          name: param.name,
          in: param.in,
          required: Boolean(param.required),
          description: param.description || schema.description || "",
          schema,
          example,
        };
      });

      let requestBody = null;
      if (op.requestBody?.content) {
        const contentTypes = Object.keys(op.requestBody.content);
        const primaryContentType = contentTypes.includes("application/json")
          ? "application/json"
          : contentTypes[0];
        const rawSchema = op.requestBody.content[primaryContentType]?.schema;
        const normalized = normalizeSchemaNode(rawSchema);
        requestBody = {
          required: Boolean(op.requestBody.required),
          contentTypes,
          schema: normalized,
          example: sampleFromNormalized(normalized, schemas, "body"),
        };
      }

      const responses = Object.entries(op.responses ?? {}).map(([status, resp]) => {
        const contentTypes = Object.keys(resp.content ?? {});
        const jsonSchema = resp.content?.["application/json"]?.schema;
        const normalized = jsonSchema ? normalizeSchemaNode(jsonSchema) : null;
        return {
          status,
          description: resp.description || "",
          contentTypes,
          schema: normalized,
          example:
            normalized && status.startsWith("2")
              ? sampleFromNormalized(normalized, schemas, "response")
              : undefined,
        };
      });

      const entry = {
        id: toKebabSlug(op.operationId || `${method}-${path}`),
        operationId: op.operationId || `${method}_${toSnakeCase(path)}`,
        method: method.toUpperCase(),
        path,
        tag,
        summary: op.summary || op.operationId || `${method.toUpperCase()} ${path}`,
        description: op.description || "",
        security: security.length > 0 ? security : ["Public"],
        parameters,
        requestBody,
        responses,
      };
      entry.examples = buildRestExamples(entry);
      operations.push(entry);
    }
  }

  const tagMap = new Map();
  for (const op of operations) {
    if (!tagMap.has(op.tag)) tagMap.set(op.tag, []);
    tagMap.get(op.tag).push(op);
  }

  const orderedTags = [...tagMap.keys()].sort((a, b) => {
    const ia = TAG_ORDER.indexOf(a);
    const ib = TAG_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const tags = orderedTags.map((name) => {
    const ops = tagMap.get(name).sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
    return {
      name,
      slug: toKebabSlug(name),
      count: ops.length,
      operationIds: ops.map((o) => o.id),
    };
  });

  const sortedOps = orderedTags.flatMap((t) =>
    tagMap.get(t).sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method)),
  );

  return {
    title: openapi.info?.title ?? "Eigna Public API",
    version: openapi.info?.version ?? "1.0.0",
    summary: openapi.info?.summary ?? "",
    description: openapi.info?.description ?? "",
    baseUrl: openapi.servers?.[0]?.url ?? "https://api.eigna.ai",
    securitySchemes: openapi.components?.securitySchemes ?? {},
    stats: {
      pathCount: Object.keys(openapi.paths ?? {}).length,
      operationCount: sortedOps.length,
      schemaCount: Object.keys(schemas).length,
      tagCount: tags.length,
    },
    schemas,
    tags,
    operations: sortedOps,
  };
}

function buildRealtimeReference(realtimeContract, asyncapi) {
  const schemas = buildNormalizedSchemas(asyncapi.components?.schemas ?? {});
  const transport = realtimeContract.transport ?? {};
  const envelopeSchemaName = stripJsonRefName(realtimeContract.envelope?.schema_ref ?? "#/components/schemas/EventEnvelope");

  const channels = (realtimeContract.channels ?? []).map((ch) => {
    const schemaName = stripJsonRefName(ch.schema_ref);
    const schemaNode = { type: "ref", ref: schemaName };
    const examplePayload = sampleFromNormalized(schemaNode, schemas, schemaName);
    if (examplePayload && typeof examplePayload === "object" && !Array.isArray(examplePayload) && "type" in examplePayload) {
      examplePayload.type = ch.event_type;
    }

    const isControl = ch.channel.startsWith("session.");
    const shortMsg = ch.proto_message.split(".").pop() || schemaName;
    const exampleFrame =
      ch.channel === "organization.events" || isControl
        ? examplePayload
        : {
            org_id: "org_acme_01",
            sequence: 42,
            event: examplePayload,
          };

    const rustViewType = `${shortMsg}View`;
    const snippets = {
      typescript: [
        `import { connectEignaRealtime } from "@eigna/sdk";`,
        ``,
        `const stream = await connectEignaRealtime({`,
        `  url: "wss://api.eigna.ai/v1/ws",`,
        `  apiKey: process.env.EIGNA_API_KEY!,`,
        `  channels: [${JSON.stringify(ch.channel)}],`,
        `});`,
        ``,
        `for await (const frame of stream) {`,
        `  if (frame.event?.type === ${JSON.stringify(ch.event_type)}) {`,
        `    console.log(frame.sequence, frame.event);`,
        `  }`,
        `}`,
      ].join("\n"),
      python: [
        `import asyncio, os`,
        `from eigna_sdk import EignaRealtimeClient`,
        ``,
        `async def main() -> None:`,
        `    async with EignaRealtimeClient(`,
        `        url="wss://api.eigna.ai/v1/ws",`,
        `        api_key=os.environ["EIGNA_API_KEY"],`,
        `    ) as ws:`,
        `        await ws.subscribe([${JSON.stringify(ch.channel)}])`,
        `        async for envelope in ws:`,
        `            if envelope.event_type == ${JSON.stringify(ch.event_type)}:`,
        `                print(envelope.sequence, envelope.payload)`,
        ``,
        `asyncio.run(main())`,
      ].join("\n"),
      rust: [
        `use buffa::MessageView;`,
        `use eigna_sdk::proto::eigna::v1::{EventEnvelopeView, ${rustViewType}};`,
        ``,
        `// Zero-copy binary Protobuf frame decoding via buffa::MessageView::decode_view`,
        `fn handle_binary_frame(frame: &[u8]) -> Result<(), buffa::DecodeError> {`,
        `    let env = EventEnvelopeView::decode_view(frame)?;`,
        `    println!("org={} seq={}", env.org_id, env.sequence);`,
        `    let _ = std::marker::PhantomData::<${rustViewType}>;`,
        `    Ok(())`,
        `}`,
      ].join("\n"),
    };

    return {
      id: toKebabSlug(ch.channel),
      channel: ch.channel,
      direction: ch.direction,
      eventType: ch.event_type,
      protoMessage: ch.proto_message,
      shortMessage: shortMsg,
      group: isControl ? "Session Control" : "Organization Events",
      summary: ch.summary,
      description: asyncapi.channels?.[ch.channel]?.description ?? ch.summary,
      schema: schemaNode,
      exampleFrame,
      snippets,
    };
  });

  return {
    title: asyncapi.info?.title ?? "Eigna Realtime WebSocket API",
    version: asyncapi.info?.version ?? "1.0.0",
    description: asyncapi.info?.description ?? "",
    transport: {
      protocol: transport.protocol ?? "wss",
      host: transport.host ?? "api.eigna.ai",
      path: transport.path ?? "/v1/ws",
      url: `${transport.protocol ?? "wss"}://${transport.host ?? "api.eigna.ai"}${transport.path ?? "/v1/ws"}`,
      heartbeatIntervalSeconds: transport.heartbeat_interval_seconds ?? 15,
      idleTimeoutSeconds: transport.idle_timeout_seconds ?? 45,
      maxFrameBytes: transport.max_frame_bytes ?? 4096,
      contentTypes: transport.content_types ?? ["application/json", "application/x-protobuf"],
    },
    envelope: {
      protoMessage: realtimeContract.envelope?.proto_message ?? "eigna.v1.EventEnvelope",
      fields: realtimeContract.envelope?.fields ?? ["org_id", "sequence", "event"],
      schema: { type: "ref", ref: envelopeSchemaName },
    },
    stats: {
      channelCount: channels.length,
      organizationEventCount: channels.filter((c) => c.group === "Organization Events").length,
      sessionControlCount: channels.filter((c) => c.group === "Session Control").length,
    },
    schemas,
    channels,
  };
}

/**
 * Clean, deterministic proto3 parser extracting package, imports, services,
 * RPC HTTP options, messages, fields, oneofs, and enums from canonical .proto files.
 */
function parseProtoFile(source) {
  const lines = source.split(/\r?\n/);
  let packageName = "";
  const imports = [];
  const services = [];
  const messages = [];
  const enums = [];

  const leadingComments = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("//")) {
      leadingComments.push(trimmed.replace(/^\/\/\s?/, ""));
    } else if (trimmed === "") {
      if (leadingComments.length > 0) break;
    } else {
      break;
    }
  }

  let pendingDoc = [];
  const stack = [];

  const flushDoc = () => {
    const text = pendingDoc.join(" ").trim();
    pendingDoc = [];
    return text;
  };

  let activeRpc = null;
  let optionDepth = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (trimmed === "") {
      if (stack.length === 0) pendingDoc = [];
      continue;
    }
    if (trimmed.startsWith("//")) {
      pendingDoc.push(trimmed.replace(/^\/\/\s?/, ""));
      continue;
    }

    const pkgMatch = trimmed.match(/^package\s+([a-zA-Z0-9_.]+)\s*;/);
    if (pkgMatch) {
      packageName = pkgMatch[1];
      pendingDoc = [];
      continue;
    }

    const impMatch = trimmed.match(/^import\s+"([^"]+)"\s*;/);
    if (impMatch) {
      imports.push(impMatch[1]);
      pendingDoc = [];
      continue;
    }

    if (activeRpc) {
      const mMatch = trimmed.match(/^method:\s*"([^"]+)"/);
      if (mMatch) activeRpc.httpMethod = mMatch[1];
      const pMatch = trimmed.match(/^path:\s*"([^"]+)"/);
      if (pMatch) activeRpc.httpPath = pMatch[1];
      const sMatch = trimmed.match(/^summary:\s*"([^"]+)"/);
      if (sMatch) activeRpc.summary = sMatch[1];

      const opens = (trimmed.match(/\{/g) || []).length;
      const closes = (trimmed.match(/\}/g) || []).length;
      optionDepth += opens - closes;
      if (optionDepth <= 0) {
        activeRpc = null;
        optionDepth = 0;
        pendingDoc = [];
      }
      continue;
    }

    if (trimmed === "}" || trimmed === "};") {
      stack.pop();
      pendingDoc = [];
      continue;
    }

    const svcMatch = trimmed.match(/^service\s+([A-Za-z0-9_]+)\s*\{/);
    if (svcMatch) {
      const svc = { name: svcMatch[1], doc: flushDoc(), rpcs: [] };
      services.push(svc);
      stack.push({ kind: "service", node: svc });
      continue;
    }

    const msgMatch = trimmed.match(/^message\s+([A-Za-z0-9_]+)\s*\{/);
    if (msgMatch) {
      const parentMsg = stack.findLast?.((s) => s.kind === "message")?.node;
      const fullName = parentMsg ? `${parentMsg.name}.${msgMatch[1]}` : msgMatch[1];
      const msg = { name: fullName, doc: flushDoc(), fields: [], oneofs: [] };
      messages.push(msg);
      stack.push({ kind: "message", node: msg });
      if (trimmed.endsWith("}")) stack.pop();
      continue;
    }

    const enumMatch = trimmed.match(/^enum\s+([A-Za-z0-9_]+)\s*\{/);
    if (enumMatch) {
      const parentMsg = stack.findLast?.((s) => s.kind === "message")?.node;
      const fullName = parentMsg ? `${parentMsg.name}.${enumMatch[1]}` : enumMatch[1];
      const en = { name: fullName, doc: flushDoc(), values: [] };
      enums.push(en);
      stack.push({ kind: "enum", node: en });
      if (trimmed.endsWith("}")) stack.pop();
      continue;
    }

    const oneofMatch = trimmed.match(/^oneof\s+([A-Za-z0-9_]+)\s*\{/);
    if (oneofMatch) {
      const parentMsg = stack[stack.length - 1];
      const oneof = { name: oneofMatch[1], doc: flushDoc(), fields: [] };
      if (parentMsg?.kind === "message") {
        parentMsg.node.oneofs.push(oneof);
      }
      stack.push({ kind: "oneof", node: oneof });
      continue;
    }

    const top = stack[stack.length - 1];
    if (!top) {
      if (trimmed.includes("{") && !trimmed.includes("}")) {
        stack.push({ kind: "other", node: null });
      }
      pendingDoc = [];
      continue;
    }

    if (top.kind === "service") {
      const rpcMatch = trimmed.match(
        /^rpc\s+([A-Za-z0-9_]+)\s*\(\s*(?:stream\s+)?([A-Za-z0-9_.]+)\s*\)\s*returns\s*\(\s*(?:stream\s+)?([A-Za-z0-9_.]+)\s*\)\s*(\{|;)/,
      );
      if (rpcMatch) {
        const rpc = {
          name: rpcMatch[1],
          requestType: rpcMatch[2],
          responseType: rpcMatch[3],
          doc: flushDoc(),
          httpMethod: undefined,
          httpPath: undefined,
          summary: undefined,
        };
        top.node.rpcs.push(rpc);
        if (rpcMatch[4] === "{") {
          activeRpc = rpc;
          optionDepth = 1;
        }
        continue;
      }
    }

    if (top.kind === "enum") {
      const valMatch = trimmed.match(/^([A-Z0-9_]+)\s*=\s*(-?\d+)/);
      if (valMatch) {
        top.node.values.push({
          name: valMatch[1],
          number: Number(valMatch[2]),
          doc: flushDoc(),
        });
        continue;
      }
    }

    if (top.kind === "message" || top.kind === "oneof") {
      if (trimmed.startsWith("option ") || trimmed.startsWith("reserved ")) {
        if (trimmed.includes("{") && !trimmed.includes("}")) {
          stack.push({ kind: "other", node: null });
        }
        pendingDoc = [];
        continue;
      }
      const mapMatch = trimmed.match(/^map<\s*([^,]+)\s*,\s*([^>]+)\s*>\s+([a-zA-Z0-9_]+)\s*=\s*(\d+)(.*)$/);
      if (mapMatch) {
        const jsonMatch = mapMatch[5].match(/json_name\s*=\s*"([^"]+)"/);
        top.node.fields.push({
          name: mapMatch[3],
          type: `map<${mapMatch[1].trim()}, ${mapMatch[2].trim()}>`,
          number: Number(mapMatch[4]),
          modifier: "map",
          jsonName: jsonMatch ? jsonMatch[1] : mapMatch[3],
          doc: flushDoc(),
        });
        continue;
      }
      const fieldMatch = trimmed.match(
        /^(optional|repeated)?\s*([A-Za-z0-9_.]+)\s+([a-zA-Z0-9_]+)\s*=\s*(\d+)(.*)$/,
      );
      if (fieldMatch && !["syntax", "edition", "option", "extend"].includes(fieldMatch[2])) {
        const jsonMatch = fieldMatch[5].match(/json_name\s*=\s*"([^"]+)"/);
        top.node.fields.push({
          name: fieldMatch[3],
          type: fieldMatch[2],
          number: Number(fieldMatch[4]),
          modifier: fieldMatch[1] || "singular",
          jsonName: jsonMatch ? jsonMatch[1] : fieldMatch[3],
          doc: flushDoc(),
        });
        continue;
      }
    }

    if (trimmed.includes("{") && !trimmed.includes("}")) {
      stack.push({ kind: "other", node: null });
    }
    pendingDoc = [];
  }

  return {
    packageName,
    imports,
    leadingComment: leadingComments.join(" ").trim(),
    services,
    messages,
    enums,
  };
}

function buildProtoReference(contractsDir, manifest, syncMetadata) {
  const manifestRaw = readFileSync(join(contractsDir, "manifest.json"));
  const downloads = [
    {
      path: "manifest.json",
      downloadUrl: "/contracts/manifest.json",
      format: "sha256-manifest",
      bytes: manifestRaw.byteLength,
      sha256: sha256Hex(manifestRaw),
    },
  ];

  const protoFiles = [];

  for (const [relPath, entry] of Object.entries(manifest.files ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
    const fullPath = join(contractsDir, relPath);
    const rawBytes = readFileSync(fullPath);
    downloads.push({
      path: relPath,
      downloadUrl: `/contracts/${relPath}`,
      format: entry.format ?? "binary",
      bytes: rawBytes.byteLength,
      sha256: entry.sha256,
    });

    if (!relPath.endsWith(".proto")) continue;
    const source = rawBytes.toString("utf8");
    const parsed = parseProtoFile(source);
    protoFiles.push({
      id: toKebabSlug(basename(relPath, ".proto")),
      file: relPath,
      name: basename(relPath),
      downloadUrl: `/contracts/${relPath}`,
      sha256: entry.sha256,
      bytes: rawBytes.byteLength,
      lineCount: source.split(/\r?\n/).length,
      ...parsed,
      source,
    });
  }

  const totalMessages = protoFiles.reduce((acc, f) => acc + f.messages.length, 0);
  const totalServices = protoFiles.reduce((acc, f) => acc + f.services.length, 0);
  const totalEnums = protoFiles.reduce((acc, f) => acc + f.enums.length, 0);

  return {
    schemaVersion: manifest.schemaVersion ?? "1.0.0",
    protoSchemaVersion: manifest.protoSchemaVersion ?? "eigna.v1",
    source: manifest.source ?? { repository: "EignaLabs/eigna-backend", basePath: "api/generated" },
    sync: syncMetadata ?? null,
    stats: {
      artifactCount: downloads.length,
      protoFileCount: protoFiles.length,
      serviceCount: totalServices,
      messageCount: totalMessages,
      enumCount: totalEnums,
    },
    downloads,
    files: protoFiles,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const manifestPath = join(opts.contractsDir, "manifest.json");
  if (!existsSync(manifestPath)) {
    throw new Error(`Missing ${manifestPath}. Run "pnpm run contracts:sync -- --backend-path <dir>" first.`);
  }

  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const syncMetadataPath = join(opts.contractsDir, "sync-metadata.json");
  const syncMetadata = existsSync(syncMetadataPath) ? JSON.parse(readFileSync(syncMetadataPath, "utf8")) : null;

  const openapi = JSON.parse(readFileSync(join(opts.contractsDir, "eigna-public-rest.openapi.json"), "utf8"));
  const asyncapi = JSON.parse(readFileSync(join(opts.contractsDir, "eigna-realtime.asyncapi.json"), "utf8"));
  const realtimeContract = JSON.parse(readFileSync(join(opts.contractsDir, "eigna-realtime-contract.json"), "utf8"));

  const outputs = [
    ["rest-reference.json", `${JSON.stringify(buildRestReference(openapi), null, 2)}\n`],
    ["realtime-reference.json", `${JSON.stringify(buildRealtimeReference(realtimeContract, asyncapi), null, 2)}\n`],
    ["proto-reference.json", `${JSON.stringify(buildProtoReference(opts.contractsDir, manifest, syncMetadata), null, 2)}\n`],
  ];

  if (opts.check) {
    const drifted = [];
    for (const [filename, expected] of outputs) {
      const target = join(opts.outDir, filename);
      if (!existsSync(target) || readFileSync(target, "utf8") !== expected) {
        drifted.push(filename);
      }
    }
    if (drifted.length > 0) {
      console.error(`Generated reference drift detected in: ${drifted.join(", ")}. Run "pnpm run reference:generate".`);
      process.exit(1);
    }
    console.log(`Reference check PASS: all ${outputs.length} generated files are up to date.`);
    return;
  }

  mkdirSync(opts.outDir, { recursive: true });
  for (const [filename, content] of outputs) {
    const target = join(opts.outDir, filename);
    writeFileSync(target, content);
    console.log(`wrote ${target} (${Buffer.byteLength(content)} bytes)`);
  }
}

main();
