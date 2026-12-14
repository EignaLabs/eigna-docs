import type { IconName } from "@/components/icons/eigna-line";
import { outline } from "@/lib/outline";
import { GUIDES, resolveTopTab, TOP_TABS, tagIcon } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";

/** One section of the docs as plain text. Written by scripts/generate-docs-index.mjs. */
export interface DocSection {
  path: string;
  page: string;
  title: string;
  text: string;
  codes?: { title: string; lang: string; text: string }[];
}

export interface SearchHit {
  section: DocSection;
  tab: TopTabId;
  icon: IconName;
  /** The HTTP method, for an endpoint. */
  method?: string;
  /** What the row says: the address of an endpoint, the title of everything else. */
  name: string;
  text: string;
}

let sections: Promise<DocSection[]> | null = null;

/** The index is a file of its own, fetched when the search or the assistant is first opened. */
export function loadSections(): Promise<DocSection[]> {
  sections ??= import("@/generated/docs-index.json").then((m) => m.default as DocSection[]);
  sections.catch(() => {
    sections = null;
  });
  return sections;
}

const operationAt = new Map(outline.operations.map((op) => [`/api-reference/op/${op.id}`, op]));
const guideIcons = new Map(GUIDES.flatMap((g) => g.items.map((i) => [i.href, i.icon ?? "document"] as const)));
const tabIcons = new Map(TOP_TABS.map((t) => [t.id, t.icon]));

/** Lower case, with the marks of a path or a name read as spaces too, so "chat completions" finds /v1/chat/completions. */
const flat = (s: string) => s.toLowerCase().replace(/‑/g, "-");
const loose = (s: string) => flat(s).replace(/[/_.\-:{}()]+/g, " ");

const STOP = new Set("a an and are as at be by can do does for from has have how i in is it my of on or should the there this to use using via was what when where which who why will with you your me we our".split(" "));

/** The words that matter in a question. A single short word is kept as it is. */
export function termsOf(query: string, natural = false): string[] {
  const all = flat(query).split(/[\s,?!"“”]+/).map((t) => t.replace(/[.:;]+$/, "")).filter(Boolean);
  if (!natural) return all;
  const kept = all.filter((t) => !STOP.has(t));
  return kept.length ? kept : all;
}

function scoreOf(section: DocSection, terms: string[], every: boolean): number {
  const op = operationAt.get(section.path.split("#")[0]);
  const title = `${flat(section.title)} ${loose(section.title)}`;
  const page = `${flat(section.page)} ${loose(section.page)} ${op ? `${flat(op.path)} ${loose(op.path)} ${op.method.toLowerCase()}` : ""}`;
  const body = `${flat(section.text)} ${loose(section.text)}`;
  let score = 0;
  let found = 0;
  for (const term of terms) {
    const stem = term.length > 4 ? term.replace(/(?:ing|ies|es|s)$/, "") : term;
    let s = 0;
    if (title.startsWith(term)) s = 9;
    else if (title.split(" ").includes(term)) s = 7;
    else if (title.includes(stem)) s = 5;
    if (page.includes(stem)) s += 3;
    if (body.includes(term)) s += 1.5 + Math.min(1.5, (body.split(term).length - 2) * 0.3);
    else if (body.includes(stem)) s += 1;
    if (s > 0) found += 1;
    score += s;
  }
  if (every && found < terms.length) return 0;
  // One word out of three is a coincidence, not an answer.
  if (found / terms.length < 0.5) return 0;
  // A whole page comes before its parts, and an answer to every word before an answer to some.
  const whole = section.path.includes("#") ? score : score * 1.12 + 0.5;
  // The start page only points at other pages, so it comes last.
  return whole * (found / terms.length) ** 1.5 * (section.path === "/" || section.path.startsWith("/#") ? 0.4 : 1);
}

/** A piece of the text around the first word that was looked for. */
export function excerpt(text: string, terms: string[], length = 130): string {
  const low = flat(text);
  const at = Math.min(...terms.map((t) => low.indexOf(t)).filter((i) => i >= 0), Number.POSITIVE_INFINITY);
  if (!Number.isFinite(at) || at < length * 0.6) return text.length > length ? `${text.slice(0, length).replace(/\s\S*$/, "")} …` : text;
  const from = text.indexOf(" ", Math.max(0, at - length * 0.4)) + 1;
  const cut = text.slice(from, from + length);
  return `… ${from + length < text.length ? `${cut.replace(/\s\S*$/, "")} …` : cut}`;
}

const toHit = (section: DocSection, terms: string[]): SearchHit => {
  const base = section.path.split("#")[0];
  const op = operationAt.get(base);
  const tab = resolveTopTab(base) ?? "architecture";
  const whole = !section.path.includes("#");
  return {
    section,
    tab,
    icon: op ? tagIcon(op.tag) : (guideIcons.get(base) ?? tabIcons.get(tab) ?? "document"),
    method: op && whole ? op.method : undefined,
    name: op && whole ? op.path : section.title,
    text: op && whole ? op.summary : whole ? excerpt(section.text, terms) : `${section.page}: ${excerpt(section.text, terms, 110)}`,
  };
};

export function search(all: DocSection[], query: string, options: { tab?: TopTabId | "all"; limit?: number; natural?: boolean } = {}): SearchHit[] {
  const { tab = "all", limit = 14, natural = false } = options;
  const terms = termsOf(query, natural);
  if (!terms.length) return [];
  const scored: { section: DocSection; score: number }[] = [];
  for (const section of all) {
    if (tab !== "all" && (resolveTopTab(section.path.split("#")[0]) ?? "architecture") !== tab) continue;
    const score = scoreOf(section, terms, !natural);
    if (score > 0) scored.push({ section, score });
  }
  scored.sort((a, b) => b.score - a.score);
  // Two parts of one page are enough in a list; the page itself leads to the rest.
  const perPage = new Map<string, number>();
  const out: SearchHit[] = [];
  for (const { section } of scored) {
    const base = section.path.split("#")[0];
    const n = perPage.get(base) ?? 0;
    if (n >= 3) continue;
    perPage.set(base, n + 1);
    out.push(toHit(section, terms));
    if (out.length >= limit) break;
  }
  return out;
}

/** Whether a reader asks rather than looks something up, in one of the languages we are asked in. */
export const isQuestion = (query: string) => /\?$|^(how|what|why|when|where|which|who|can|could|do|does|is|are|should|wie|was|warum|wann|wo|kann|cómo|qué)\b.*\s/i.test(query);

/** What the search shows before anything is typed. */
export const START_HITS: { href: string; icon: IconName; name: string; text: string }[] = [
  { href: "/getting-started", icon: "gate", name: "Getting started", text: "From a workspace to your first Bot" },
  { href: "/architecture/acp", icon: "bot", name: "Bots and ACP", text: "Connect scripts, local apps and your phone" },
  { href: "/architecture/plugins-mcp", icon: "plugin", name: "Bots and MCP plugins", text: "Outside tools, and your own MCP server" },
  { href: "/api-reference", icon: "server", name: "REST API reference", text: "Every public endpoint of api.eigna.ai" },
  { href: "/websockets", icon: "stream", name: "WebSockets and realtime events", text: "Channels, payloads and reconnects" },
  { href: "/sdks", icon: "package", name: "Official SDKs", text: "Rust, TypeScript and Python" },
];
