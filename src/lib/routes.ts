import type { IconName } from "@/components/icons/eigna-line";
import { outline } from "@/lib/outline";
import type { TopTabId } from "@/lib/types";

export interface TopTabSpec {
  id: TopTabId;
  label: string;
  href: string;
  icon: IconName;
  /** One line for the phone menu, the home page and the 404. */
  text: string;
}

export const TOP_TABS: TopTabSpec[] = [
  { id: "architecture", label: "Guides", href: "/getting-started", icon: "document", text: "Set up, connect Bots and plugins, choose compute" },
  { id: "security", label: "Security", href: "/security/post-quantum", icon: "security", text: "Transport, vaults, the privacy firewall, model safety" },
  { id: "rest", label: "REST API", href: "/api-reference", icon: "server", text: "Every public endpoint of api.eigna.ai" },
  { id: "websockets", label: "WebSockets", href: "/websockets", icon: "stream", text: "Realtime events on /v1/ws" },
  { id: "protobuf", label: "Protobuf", href: "/protobuf", icon: "schema", text: "The contracts behind every request" },
  { id: "sdks", label: "SDKs", href: "/sdks", icon: "package", text: "Rust, TypeScript and Python" },
];

export function normalizePathname(raw: string): string {
  const withoutHash = raw.split("#")[0]?.split("?")[0] ?? "/";
  const trimmed = withoutHash.replace(/\/+$/, "");
  const p = trimmed === "" ? "/" : trimmed;
  if (p === "/rest" || p.startsWith("/rest/")) return p.replace("/rest", "/api-reference");
  return p;
}

export function resolveTopTab(pathname: string): TopTabId | null {
  const p = normalizePathname(pathname);
  if (p === "/") return null;
  if (p.startsWith("/security")) return "security";
  if (p.startsWith("/api-reference")) return "rest";
  if (p.startsWith("/websockets")) return "websockets";
  if (p.startsWith("/protobuf")) return "protobuf";
  if (p.startsWith("/sdks")) return "sdks";
  return "architecture";
}

export interface SidebarLink {
  label: string;
  href: string;
  icon?: IconName;
  /** HTTP method, stream direction or a count, set quietly at the end of the row. */
  hint?: string;
}

export interface SidebarGroup {
  title: string;
  items: SidebarLink[];
  /** A group with an icon folds; the one that holds the open page is always open. */
  icon?: IconName;
}

/** The names of the endpoint groups as they read in a menu, and their icons. */
const TAGS: Record<string, { label: string; icon: IconName }> = {
  Inference: { label: "Inference", icon: "answer" },
  Models: { label: "Models", icon: "model" },
  "Audio & Media": { label: "Audio and media", icon: "image" },
  Voice: { label: "Voice", icon: "voice" },
  "RAG & Documents": { label: "Documents and retrieval", icon: "sources" },
  MCP: { label: "MCP", icon: "plugin" },
  Usage: { label: "Usage", icon: "benchmark" },
};
export const tagLabel = (tag: string) => TAGS[tag]?.label ?? tag.replace(/ & /g, " and ");
export const tagIcon = (tag: string): IconName => TAGS[tag]?.icon ?? "server";
export const tagNames = [...new Set(outline.operations.map((op) => op.tag))];

export const GUIDES: SidebarGroup[] = [
  {
    title: "Start",
    items: [
      { label: "Introduction", href: "/", icon: "document" },
      { label: "Getting started", href: "/getting-started", icon: "gate" },
      { label: "Eigna CLI", href: "/cli", icon: "terminal" },
      { label: "System architecture", href: "/architecture/overview", icon: "network" },
    ],
  },
  {
    title: "Bots",
    items: [
      { label: "Bots and ACP", href: "/architecture/acp", icon: "bot" },
      { label: "Bots and MCP plugins", href: "/architecture/plugins-mcp", icon: "plugin" },
      { label: "Cloud Bots and local control", href: "/architecture/cloud-bots", icon: "cloud" },
    ],
  },
  {
    title: "Models and plans",
    items: [
      { label: "Specialist models and voice", href: "/architecture/specialist-models", icon: "expert" },
      { label: "Plans and compute", href: "/architecture/plans", icon: "gpu" },
    ],
  },
];

const SECURITY: SidebarGroup[] = [
  {
    title: "Security and custody",
    items: [
      { label: "Post-quantum security", href: "/security/post-quantum", icon: "security" },
      { label: "Zero-knowledge vaults", href: "/security/zero-knowledge-vault", icon: "lock" },
      { label: "Privacy firewall", href: "/security/privacy-firewall", icon: "filter" },
      { label: "Safety ablation", href: "/security/safety-ablation", icon: "policy" },
    ],
  },
];

export function getSidebarForTab(tab: TopTabId): SidebarGroup[] {
  if (tab === "security") return SECURITY;

  if (tab === "rest") {
    return [
      {
        title: "REST API",
        items: [{ label: "All endpoints", href: "/api-reference", icon: "server", hint: String(outline.stats.operations) }],
      },
      ...tagNames.map((tag) => ({
        title: tagLabel(tag),
        icon: tagIcon(tag),
        items: outline.operations
          .filter((op) => op.tag === tag)
          .map((op) => ({ label: op.summary, href: `/api-reference/op/${op.id}`, hint: op.method })),
      })),
    ];
  }

  if (tab === "websockets") {
    const rows = (group: string): SidebarLink[] =>
      outline.channels
        .filter((c) => c.group === group)
        .map((c) => ({ label: c.eventType, href: `/websockets/${c.id}`, hint: c.direction === "publish" ? "Send" : "Receive" }));
    return [
      { title: "Realtime", items: [{ label: "Connecting to /v1/ws", href: "/websockets", icon: "stream" }] },
      { title: "Organization events", items: rows("Organization Events") },
      { title: "Session control", items: rows("Session Control") },
    ];
  }

  if (tab === "protobuf") {
    return [
      { title: "Contracts", items: [{ label: "Download and generate", href: "/protobuf", icon: "import" }] },
      {
        title: "Files in eigna.v1",
        items: outline.protos.map((f) => ({ label: f.name, href: `/protobuf/${f.id}`, icon: "file" as const, hint: String(f.messages) })),
      },
    ];
  }

  if (tab === "sdks") {
    return [
      {
        title: "Official SDKs",
        items: [
          { label: "Quickstarts", href: "/sdks", icon: "package" },
          { label: "Rust", href: "/sdks#rust", icon: "code" },
          { label: "TypeScript", href: "/sdks#typescript", icon: "code" },
          { label: "Python", href: "/sdks#python", icon: "code" },
        ],
      },
    ];
  }

  return GUIDES;
}

export interface PageMeta {
  title: string;
  description: string;
}

const PAGES: Record<string, PageMeta> = {
  "/": {
    title: "Build on Eigna",
    description: "The documentation of Eigna: private models, Eigna Bots, ACP, MCP plugins, security, REST API, WebSockets, Protobuf contracts and SDKs.",
  },
  "/getting-started": {
    title: "Getting started",
    description: "Create your workspace on app.eigna.ai, install Eigna Bots on desktop and phone, pick a template and connect your first plugins.",
  },
  "/cli": {
    title: "Eigna CLI",
    description: "Install the Rust Eigna CLI, sign in with browser PKCE, mint one-time post-quantum API keys and call REST, MCP and ACP.",
  },
  "/architecture/overview": {
    title: "System architecture",
    description: "Models, Bots and plugins run on three separate rails. What each rail can reach, and what never crosses between them.",
  },
  "/architecture/acp": {
    title: "Bots and ACP",
    description: "Connect scripts, local AI apps or your phone to your Bots over JSON-RPC 2.0: transports, methods and working examples.",
  },
  "/architecture/plugins-mcp": {
    title: "Bots and MCP plugins",
    description: "Connect outside tools to your Bots, add a custom MCP server, or call your Eigna models from any MCP client.",
  },
  "/architecture/specialist-models": {
    title: "Specialist models, voice and meeting notes",
    description: "How Eigna Base routes to your specialist models, how meeting notes work without a bot in the call, and how to call a specialist directly.",
  },
  "/architecture/cloud-bots": {
    title: "Cloud Bots, local control and sync",
    description: "Run Bots on your computer or in their own Linux microVM, control your screen from your phone, and keep devices in sync.",
  },
  "/architecture/plans": {
    title: "Plans and dedicated compute",
    description: "Flat plans in EUR without a price per token on Eigna models, from free local use to dedicated GPUs for one organization.",
  },
  "/security/post-quantum": {
    title: "Post-quantum security",
    description: "How eigna:// protects sessions, API traffic and vaults with hybrid post-quantum security on top of TLS 1.3.",
  },
  "/security/zero-knowledge-vault": {
    title: "Zero-knowledge vaults",
    description: "Your device creates and holds the keys. What is stored on each side, and why Eigna cannot read it.",
  },
  "/security/privacy-firewall": {
    title: "Privacy firewall",
    description: "What Eigna Bots masks before a turn leaves for an outside app, how masking is reversed, and what is blocked.",
  },
  "/security/safety-ablation": {
    title: "Safety ablation",
    description: "Which capabilities are removed from the weights of every Eigna model, and how verified organizations are handled.",
  },
  "/api-reference": {
    title: "REST API reference",
    description: `All ${outline.stats.operations} public endpoints of api.eigna.ai with parameters, schemas, status codes and examples in cURL, TypeScript, Python and Rust.`,
  },
  "/websockets": {
    title: "WebSockets and realtime events",
    description: `Connect to wss://api.eigna.ai/v1/ws: authentication, ordering, reconnects and all ${outline.stats.channels} channels with payloads.`,
  },
  "/protobuf": {
    title: "Protobuf contracts",
    description: "Download the eigna.v1 schemas and the compiled descriptor, verify their SHA-256 digests and generate typed clients.",
  },
  "/sdks": {
    title: "Official SDKs",
    description: "Install the Eigna SDK for Rust, TypeScript or Python and make your first REST, meeting notes and realtime calls.",
  },
};

const NOT_FOUND: PageMeta = { title: "This page is not here", description: "The address does not lead to a page of the Eigna documentation." };

/** Title and description of a page, or null when there is no such page. */
export function findPage(pathname: string): PageMeta | null {
  const p = normalizePathname(pathname);
  if (PAGES[p]) return PAGES[p];
  const op = outline.operations.find((o) => p === `/api-reference/op/${o.id}`);
  if (op) return { title: op.summary, description: `${op.method} ${op.path} on api.eigna.ai: parameters, request and response schemas, status codes and examples in four languages.` };
  const channel = outline.channels.find((c) => p === `/websockets/${c.id}`);
  if (channel) return { title: channel.eventType, description: `${channel.summary} on ${channel.channel}: payload schema, example frame and client code.` };
  const proto = outline.protos.find((f) => p === `/protobuf/${f.id}`);
  if (proto) return { title: proto.name, description: `${proto.name} of the eigna.v1 contracts: services, messages, fields, enums and the canonical source.` };
  return null;
}

export const pageMeta = (pathname: string): PageMeta => findPage(pathname) ?? NOT_FOUND;
export const documentTitle = (pathname: string) => `Eigna Docs: ${pageMeta(pathname).title}`;

/** Every page in reading order. The prerenderer, the sitemap and "previous and next" follow it. */
export const PAGE_ORDER: string[] = [
  ...GUIDES.flatMap((g) => g.items.map((i) => i.href)),
  ...SECURITY.flatMap((g) => g.items.map((i) => i.href)),
  "/api-reference",
  ...tagNames.flatMap((tag) => outline.operations.filter((o) => o.tag === tag).map((o) => `/api-reference/op/${o.id}`)),
  "/websockets",
  ...outline.channels.map((c) => `/websockets/${c.id}`),
  "/protobuf",
  ...outline.protos.map((f) => `/protobuf/${f.id}`),
  "/sdks",
];

const LABELS = new Map([...GUIDES, ...SECURITY].flatMap((g) => g.items.map((i) => [i.href, i.label] as const)));
/** The name of a page as the menus use it. */
export const pageLabel = (pathname: string) => LABELS.get(normalizePathname(pathname)) ?? pageMeta(pathname).title;

export function neighbours(pathname: string): { previous: string | null; next: string | null } {
  const at = PAGE_ORDER.indexOf(normalizePathname(pathname));
  if (at < 0) return { previous: null, next: null };
  return { previous: PAGE_ORDER[at - 1] ?? null, next: PAGE_ORDER[at + 1] ?? null };
}
