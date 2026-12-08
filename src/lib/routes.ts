import { protoReference, realtimeReference, restReference } from "@/lib/data";
import type { SearchItem, TopTabId } from "@/lib/types";

export interface TopTabSpec {
  id: TopTabId;
  label: string;
  href: string;
}

export const TOP_TABS: TopTabSpec[] = [
  { id: "architecture", label: "Architecture", href: "/" },
  { id: "security", label: "Security & Protocol", href: "/security/post-quantum" },
  { id: "rest", label: "REST API", href: "/api-reference" },
  { id: "websockets", label: "WebSockets", href: "/websockets" },
  { id: "protobuf", label: "Protobuf", href: "/protobuf" },
  { id: "sdks", label: "SDKs", href: "/sdks" },
];

export function normalizePathname(raw: string): string {
  const withoutHash = raw.split("#")[0]?.split("?")[0] ?? "/";
  const trimmed = withoutHash.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function resolveTopTab(pathname: string): TopTabId {
  const p = normalizePathname(pathname);
  if (p.startsWith("/security")) return "security";
  if (p.startsWith("/api-reference") || p === "/rest" || p.startsWith("/rest/")) return "rest";
  if (p.startsWith("/websockets")) return "websockets";
  if (p.startsWith("/protobuf")) return "protobuf";
  if (p.startsWith("/sdks")) return "sdks";
  return "architecture";
}

export interface SidebarLink {
  label: string;
  href: string;
  badge?: string;
  mono?: boolean;
}

export interface SidebarGroup {
  title: string;
  items: SidebarLink[];
}

export function getSidebarForTab(tab: TopTabId): SidebarGroup[] {
  if (tab === "architecture") {
    return [
      {
        title: "Overview",
        items: [
          { label: "Introduction", href: "/" },
          { label: "Getting Started", href: "/getting-started" },
          { label: "System Architecture", href: "/architecture/overview" },
        ],
      },
      {
        title: "Platform & Models",
        items: [
          { label: "Specialist Models & Eigna Base", href: "/architecture/specialist-models" },
          { label: "Cloud Bots & Device Sync", href: "/architecture/cloud-bots" },
          { label: "Plans & Dedicated Compute", href: "/architecture/plans" },
        ],
      },
      {
        title: "Agent Protocol & Extensions",
        items: [
          { label: "ACP Client Authority", href: "/architecture/acp" },
          { label: "External Plugins via MCP", href: "/architecture/plugins-mcp" },
        ],
      },
    ];
  }

  if (tab === "security") {
    return [
      {
        title: "Cryptography & Custody",
        items: [
          { label: "Post-Quantum (eigna://)", href: "/security/post-quantum" },
          { label: "Zero-Knowledge Vaults", href: "/security/zero-knowledge-vault" },
          { label: "Privacy Firewall", href: "/security/privacy-firewall" },
          { label: "Weight-Space Safety Ablation", href: "/security/safety-ablation" },
        ],
      },
    ];
  }

  if (tab === "rest") {
    const groups: SidebarGroup[] = [
      {
        title: "Gateway Reference",
        items: [
          { label: "All Endpoints", href: "/api-reference", badge: String(restReference.stats.operationCount) },
        ],
      },
    ];
    for (const tag of restReference.tags) {
      const ops = restReference.operations.filter((o) => o.tag === tag.name);
      groups.push({
        title: tag.name,
        items: ops.map((op) => ({
          label: op.summary,
          href: `/api-reference/op/${op.id}`,
          badge: op.method,
        })),
      });
    }
    return groups;
  }

  if (tab === "websockets") {
    const orgEvents = realtimeReference.channels.filter((c) => c.group === "Organization Events");
    const ctrl = realtimeReference.channels.filter((c) => c.group === "Session Control");
    return [
      {
        title: "Realtime Protocol",
        items: [
          { label: "WebSocket Overview (/v1/ws)", href: "/websockets" },
        ],
      },
      {
        title: "Organization Events",
        items: orgEvents.map((c) => ({
          label: c.eventType,
          href: `/websockets/${c.id}`,
          badge: c.direction === "publish" ? "PUB" : "SUB",
          mono: true,
        })),
      },
      {
        title: "Session Control",
        items: ctrl.map((c) => ({
          label: c.eventType,
          href: `/websockets/${c.id}`,
          badge: c.direction === "publish" ? "PUB" : "SUB",
          mono: true,
        })),
      },
    ];
  }

  if (tab === "protobuf") {
    return [
      {
        title: "Contracts & Tooling",
        items: [
          { label: "Contract Downloads & buf / buffa", href: "/protobuf" },
        ],
      },
      {
        title: "eigna.v1 Protobuf Files",
        items: protoReference.files.map((f) => ({
          label: f.name,
          href: `/protobuf/${f.id}`,
          badge: String(f.messages.length),
          mono: true,
        })),
      },
    ];
  }

  return [
    {
      title: "Official SDKs",
      items: [
        { label: "SDK Quickstarts", href: "/sdks" },
        { label: "Rust (buffa 0.9.2)", href: "/sdks#rust" },
        { label: "TypeScript (@eigna/sdk)", href: "/sdks#typescript" },
        { label: "Python (eigna-sdk)", href: "/sdks#python" },
      ],
    },
  ];
}

let cachedSearchIndex: SearchItem[] | null = null;

export function getSearchIndex(): SearchItem[] {
  if (cachedSearchIndex) return cachedSearchIndex;
  const items: SearchItem[] = [
    {
      id: "page-intro",
      title: "Introduction",
      subtitle: "Sovereign private models, Bots, and client-held post-quantum custody",
      category: "Page",
      path: "/",
      keywords: "introduction architecture overview eigna bots private models",
    },
    {
      id: "page-getting-started",
      title: "Getting Started & Invites",
      subtitle: "Accepting invites, SSO on app.eigna.ai, Eigna Bots Desktop/Mobile, workspaces, Orchestrator Bot",
      category: "Page",
      path: "/getting-started",
      keywords: "getting started quickstart invite sso onboarding app.eigna.ai bots.eigna.ai workspace orchestrator bot",
    },
    {
      id: "page-specialists",
      title: "Specialist Models & Eigna Base Router",
      subtitle: "Always-on Eigna Base, digital pathology, radiology, legal, coding, voice, video, X-Eigna-Direct-Specialist",
      category: "Page",
      path: "/architecture/specialist-models",
      keywords: "eigna base router specialist pathology histopathology radiology legal coding voice video direct specialist header clinical decision support",
    },
    {
      id: "page-cloud-bots",
      title: "Cloud Bots & Encrypted Cross-Device Sync",
      subtitle: "Isolated Linux microVMs per Bot, auto-cleanup, local-only cyber enforcement, Desktop/Mobile sync",
      category: "Page",
      path: "/architecture/cloud-bots",
      keywords: "cloud bots microvm linux browser terminal workspace auto cleanup offensive cybersecurity local only encrypted sync desktop mobile",
    },
    {
      id: "page-plans",
      title: "Plans, Dedicated Compute & Model Ownership",
      subtitle: "Flat-Bill EUR subscriptions (€0.00/token), dedicated single-tenant GPUs, Unlimited weight downloads",
      category: "Page",
      path: "/architecture/plans",
      keywords: "plans pricing flat bill eur free local pro enterprise dedicated gpu single tenant unlimited weight downloads",
    },
    {
      id: "page-arch",
      title: "System Architecture Overview",
      subtitle: "Three isolated protocol rails: eigna://, ACP, and MCP #plugins",
      category: "Page",
      path: "/architecture/overview",
      keywords: "architecture three layer commutator boundary isolation matrix",
    },
    {
      id: "page-acp",
      title: "ACP Client Authority",
      subtitle: "How Eigna Bots governs Bots and external coding harnesses over JSON-RPC 2.0",
      category: "Page",
      path: "/architecture/acp",
      keywords: "acp agent client protocol initialize session prompt permission gate",
    },
    {
      id: "page-mcp",
      title: "External Plugins via MCP",
      subtitle: "Scoped #plugins on an isolated MCP side-port with zero vault key exposure",
      category: "Page",
      path: "/architecture/plugins-mcp",
      keywords: "mcp plugins side-port tools call scoping",
    },
    {
      id: "page-pq",
      title: "Post-Quantum Protocol (eigna://)",
      subtitle: "X25519 + ML-KEM-1024, Ed25519 + ML-DSA-87, eigna_pq1 keys, and X-Eigna-PQ-Auth",
      category: "Page",
      path: "/security/post-quantum",
      keywords: "post quantum ml-kem-1024 ml-dsa-87 x25519 ed25519 pop auth replay",
    },
    {
      id: "page-vault",
      title: "Zero-Knowledge Client Vaults",
      subtitle: "Self-custody encryption with mandatory WebAuthn Passkey reveal",
      category: "Page",
      path: "/security/zero-knowledge-vault",
      keywords: "vault zero knowledge passkey webauthn ciphertext envelope",
    },
    {
      id: "page-firewall",
      title: "External Harness Privacy Firewall",
      subtitle: "Deterministic [EIGNA_..._N] context masking and fail-closed blocking",
      category: "Page",
      path: "/security/privacy-firewall",
      keywords: "privacy firewall redaction masking fail closed external harness",
    },
    {
      id: "page-safety-ablation",
      title: "Weight-Space Safety Ablation",
      subtitle: "Mandatory default weight-space ablation, permanent CBRN removal, verified restricted domains",
      category: "Page",
      path: "/security/safety-ablation",
      keywords: "safety ablation weight space cbrn weapons offensive cybersecurity biomedicine fail closed gate",
    },
    {
      id: "page-rest",
      title: "REST API Reference",
      subtitle: `${restReference.stats.operationCount} operations across ${restReference.stats.pathCount} paths on api.eigna.ai`,
      category: "Page",
      path: "/api-reference",
      keywords: "rest api openapi endpoints swagger reference",
    },
    {
      id: "page-ws",
      title: "WebSockets (/v1/ws) & Realtime Streams",
      subtitle: `${realtimeReference.stats.channelCount} channels over wss://api.eigna.ai/v1/ws`,
      category: "Page",
      path: "/websockets",
      keywords: "websocket ws realtime stream asyncapi event envelope protobuf",
    },
    {
      id: "page-proto",
      title: "Protobuf Contracts & buf / buffa Guide",
      subtitle: `${protoReference.stats.protoFileCount} .proto schemas and eigna-v1.binpb downloads`,
      category: "Page",
      path: "/protobuf",
      keywords: "protobuf proto3 binpb buf buffa 0.9.2 sha256 download",
    },
    {
      id: "page-sdks",
      title: "Official SDKs (Rust, TypeScript, Python)",
      subtitle: "Quickstarts for EignaLabs/eigna-sdks across REST, WebSockets, and PQ auth",
      category: "Page",
      path: "/sdks",
      keywords: "sdk rust buffa typescript python client install quickstart",
    },
  ];

  for (const op of restReference.operations) {
    items.push({
      id: `op-${op.id}`,
      title: `${op.method} ${op.path}`,
      subtitle: `${op.summary} · ${op.tag}`,
      category: "REST Endpoint",
      badge: op.method,
      path: `/api-reference/op/${op.id}`,
      keywords: `${op.method} ${op.path} ${op.operationId} ${op.summary} ${op.tag} ${op.description}`,
    });
  }

  for (const ch of realtimeReference.channels) {
    items.push({
      id: `ws-${ch.id}`,
      title: ch.channel,
      subtitle: `${ch.eventType} · ${ch.summary}`,
      category: "WebSocket",
      badge: ch.direction === "publish" ? "PUB" : "SUB",
      path: `/websockets/${ch.id}`,
      keywords: `${ch.channel} ${ch.eventType} ${ch.protoMessage} ${ch.summary}`,
    });
  }

  for (const file of protoReference.files) {
    items.push({
      id: `proto-file-${file.id}`,
      title: file.name,
      subtitle: `${file.packageName} · ${file.messages.length} messages, ${file.services.length} services`,
      category: "Protobuf",
      badge: "PROTO",
      path: `/protobuf/${file.id}`,
      keywords: `${file.name} ${file.file} ${file.messages.map((m) => m.name).join(" ")} ${file.services.map((s) => s.name).join(" ")}`,
    });
    for (const msg of file.messages) {
      items.push({
        id: `proto-msg-${file.id}-${msg.name}`,
        title: `eigna.v1.${msg.name}`,
        subtitle: `${file.name} · ${msg.doc || `${msg.fields.length} fields`}`,
        category: "Protobuf",
        badge: "MSG",
        path: `/protobuf/${file.id}#msg-${msg.name}`,
        keywords: `${msg.name} ${file.name} ${msg.doc} ${msg.fields.map((f) => f.name).join(" ")}`,
      });
    }
  }

  cachedSearchIndex = items;
  return items;
}
