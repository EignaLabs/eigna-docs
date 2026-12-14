import { protoReference, realtimeReference, restReference } from "@/lib/data";
import type { SearchItem, TopTabId } from "@/lib/types";

export interface TopTabSpec {
  id: TopTabId;
  label: string;
  href: string;
}

export const TOP_TABS: TopTabSpec[] = [
  { id: "architecture", label: "Bots & Platform", href: "/" },
  { id: "security", label: "Security", href: "/security/post-quantum" },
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
          { label: "Getting started", href: "/getting-started" },
          { label: "System architecture", href: "/architecture/overview" },
        ],
      },
      {
        title: "Bots ACP and MCP",
        items: [
          { label: "Bots and ACP", href: "/architecture/acp" },
          { label: "Bots and MCP plugins", href: "/architecture/plugins-mcp" },
        ],
      },
      {
        title: "Platform and models",
        items: [
          { label: "Specialist models and Voice", href: "/architecture/specialist-models" },
          { label: "Cloud Bots and Local Control", href: "/architecture/cloud-bots" },
          { label: "Plans and dedicated compute", href: "/architecture/plans" },
        ],
      },
    ];
  }

  if (tab === "security") {
    return [
      {
        title: "Cryptography and custody",
        items: [
          { label: "Post-quantum (eigna://)", href: "/security/post-quantum" },
          { label: "Zero-knowledge vaults", href: "/security/zero-knowledge-vault" },
          { label: "Privacy firewall", href: "/security/privacy-firewall" },
          { label: "Weight-space safety ablation", href: "/security/safety-ablation" },
        ],
      },
    ];
  }

  if (tab === "rest") {
    const groups: SidebarGroup[] = [
      {
        title: "Gateway reference",
        items: [
          { label: "All endpoints", href: "/api-reference", badge: String(restReference.stats.operationCount) },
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
        title: "Realtime protocol",
        items: [
          { label: "WebSocket overview (/v1/ws)", href: "/websockets" },
        ],
      },
      {
        title: "Organization events",
        items: orgEvents.map((c) => ({
          label: c.eventType,
          href: `/websockets/${c.id}`,
          badge: c.direction === "publish" ? "PUB" : "SUB",
          mono: true,
        })),
      },
      {
        title: "Session control",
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
        title: "Contracts and tooling",
        items: [
          { label: "Downloads and buf / buffa", href: "/protobuf" },
        ],
      },
      {
        title: "eigna.v1 Protobuf files",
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
        { label: "SDK quickstarts", href: "/sdks" },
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
      subtitle: "Private models, Eigna Bots, ACP, MCP plugins, and client-held post-quantum custody",
      category: "Page",
      path: "/",
      keywords: "introduction architecture overview eigna bots private models acp mcp api",
    },
    {
      id: "page-getting-started",
      title: "Getting started",
      subtitle: "Sign in on app.eigna.ai, install Eigna Bots Desktop/Mobile, templates, Factory, and Orchestrator Bot",
      category: "Page",
      path: "/getting-started",
      keywords: "getting started quickstart invite sso onboarding app.eigna.ai bots.eigna.ai workspace orchestrator bot templates founder student factory",
    },
    {
      id: "page-acp",
      title: "Bots and ACP (Agent Client Protocol)",
      subtitle: "ACP Client Authority, local acp.sock and port 17945 server, Mobile Remote Computer, eigna/factory, computer.screen",
      category: "Page",
      path: "/architecture/acp",
      keywords: "acp agent client protocol initialize session prompt permission gate acp.sock 17945 tailscale eigna/bots eigna/factory computer.screen computer.input computer.control sub-bots",
    },
    {
      id: "page-mcp",
      title: "Bots and MCP plugins",
      subtitle: "1-click OAuth plugins, QR channels, 1Password Touch ID, custom Streamable HTTP MCP servers, and POST /mcp",
      category: "Page",
      path: "/architecture/plugins-mcp",
      keywords: "mcp plugins side-port tools list tools call custom mcp streamable http 2025-03-26 2025-06-18 oauth 1password telegram whatsapp signal needs you approval",
    },
    {
      id: "page-specialists",
      title: "Specialist models, Voice and Meeting Notes",
      subtitle: "Always-on Eigna Base router, Live Duplex Voice, Bot-free Meeting Notes (/v1/meetings/notes), X-Eigna-Direct-Specialist",
      category: "Page",
      path: "/architecture/specialist-models",
      keywords: "eigna base router specialist pathology histopathology radiology legal coding voice duplex meeting notes /v1/meetings/notes direct specialist header",
    },
    {
      id: "page-cloud-bots",
      title: "Cloud Bots, Local Control and Sync",
      subtitle: "Strict 1 VM per top-level Bot, 0 per Group, 0 extra per Sub-Bot, Local Computer screen control, Desktop/Mobile sync",
      category: "Page",
      path: "/architecture/cloud-bots",
      keywords: "cloud bots microvm vm ownership sub-bots local computer screen cursor control remote computer mobile tailscale encrypted sync desktop",
    },
    {
      id: "page-plans",
      title: "Plans and dedicated compute",
      subtitle: "Free Local vs Pro (€50/mo) and Enterprise S/M/L/XL, €0.00/token on Eigna models, approved 3-day trials, billing",
      category: "Page",
      path: "/architecture/plans",
      keywords: "plans pricing flat bill eur free local pro enterprise dedicated gpu single tenant unlimited weight downloads trial stripe billing",
    },
    {
      id: "page-arch",
      title: "System architecture overview",
      subtitle: "Three isolated protocol rails: eigna://, ACP, and MCP #plugins",
      category: "Page",
      path: "/architecture/overview",
      keywords: "architecture three layer commutator boundary isolation matrix",
    },
    {
      id: "page-pq",
      title: "Post-quantum protocol (eigna://)",
      subtitle: "X25519 + ML-KEM-1024, Ed25519 + ML-DSA-87, eigna_pq1 keys, and X-Eigna-PQ-Auth",
      category: "Page",
      path: "/security/post-quantum",
      keywords: "post quantum ml-kem-1024 ml-dsa-87 x25519 ed25519 pop auth replay",
    },
    {
      id: "page-vault",
      title: "Zero-knowledge client vaults",
      subtitle: "Self-custody encryption with mandatory WebAuthn Passkey reveal",
      category: "Page",
      path: "/security/zero-knowledge-vault",
      keywords: "vault zero knowledge passkey webauthn ciphertext envelope",
    },
    {
      id: "page-firewall",
      title: "External harness privacy firewall",
      subtitle: "Deterministic [EIGNA_..._N] context masking and fail-closed blocking",
      category: "Page",
      path: "/security/privacy-firewall",
      keywords: "privacy firewall redaction masking fail closed external harness",
    },
    {
      id: "page-safety-ablation",
      title: "Weight-space safety ablation",
      subtitle: "Mandatory default weight-space ablation, permanent CBRN removal, verified restricted domains",
      category: "Page",
      path: "/security/safety-ablation",
      keywords: "safety ablation weight space cbrn weapons offensive cybersecurity biomedicine fail closed gate",
    },
    {
      id: "page-rest",
      title: "REST API reference",
      subtitle: `${restReference.stats.operationCount} OpenAPI operations plus Meeting Notes CRUD on api.eigna.ai`,
      category: "Page",
      path: "/api-reference",
      keywords: "rest api openapi endpoints reference billing cloud-vms bots routines plugins oauth meetings notes",
    },
    {
      id: "page-ws",
      title: "WebSockets (/v1/ws) and realtime streams",
      subtitle: `${realtimeReference.stats.channelCount} channels over wss://api.eigna.ai/v1/ws`,
      category: "Page",
      path: "/websockets",
      keywords: "websocket ws realtime stream asyncapi event envelope protobuf",
    },
    {
      id: "page-proto",
      title: "Protobuf contracts and buf / buffa guide",
      subtitle: `${protoReference.stats.protoFileCount} .proto schemas and eigna-v1.binpb downloads`,
      category: "Page",
      path: "/protobuf",
      keywords: "protobuf proto3 binpb buf buffa 0.9.2 sha256 download",
    },
    {
      id: "page-sdks",
      title: "Official SDKs (Rust, TypeScript, Python)",
      subtitle: "Quickstarts for EignaLabs/eigna-sdks across REST, Meeting Notes, WebSockets, and PQ auth",
      category: "Page",
      path: "/sdks",
      keywords: "sdk rust buffa typescript python client install quickstart meeting notes",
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
