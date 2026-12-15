import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { App, Page } from "@/App";
import { LOCKUP_MARK, LOCKUP_WORD } from "@/components/brand/lockup-paths";
import { eignaLine } from "@/components/icons/eigna-line";
import { EveryTab } from "@/components/ui/code-block";
import { outline } from "@/lib/outline";
import { RouterProvider } from "@/lib/router";
import { pageMeta, resolveTopTab, TOP_TABS } from "@/lib/routes";

export { documentTitle, PAGE_ORDER, pageMeta } from "@/lib/routes";
export { THEME_SCRIPT } from "@/lib/theme";

const toText = async (node: React.ReactNode) => new Response((await prerender(node)).prelude).text();

/** A whole page with its shell, as the browser will hydrate it. */
export const renderApp = (path: string) =>
  toText(
    <StrictMode>
      <RouterProvider initial={path}>
        <App />
      </RouterProvider>
    </StrictMode>,
  );

/** The content of a page alone, for the search index and the assistant. */
export const renderPage = (path: string) =>
  toText(
    <EveryTab.Provider value>
      <RouterProvider initial={path}>
        <Page pathname={path} />
      </RouterProvider>
    </EveryTab.Provider>,
  );

/** What the share image of a page says: its section, its title, and either the address it documents or a short lead. */
export interface OgCard {
  title: string;
  lead: string;
  section?: string;
  /** The Eigna Line drawing of the section, as SVG elements on a 24 grid. */
  icon?: string;
  /** An HTTP method or a stream direction, with the path or channel beside it. */
  method?: string;
  address?: string;
}

export function ogCard(path: string): OgCard {
  if (path === "/") return { title: "Build on Eigna.", lead: "Guides, API reference and SDKs for your own models and Bots." };
  const meta = pageMeta(path);
  const tab = TOP_TABS.find((t) => t.id === resolveTopTab(path));
  const card: OgCard = { title: meta.title, lead: meta.description, section: tab?.label, icon: tab ? eignaLine[tab.icon] : undefined };
  const op = outline.operations.find((o) => path === `/api-reference/op/${o.id}`);
  if (op) return { ...card, method: op.method, address: op.path, lead: "" };
  const channel = outline.channels.find((c) => path === `/websockets/${c.id}`);
  if (channel) return { ...card, method: channel.direction === "publish" ? "Send" : "Receive", address: channel.channel, lead: channel.summary };
  const proto = outline.protos.find((f) => path === `/protobuf/${f.id}`);
  if (proto) {
    const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
    const parts = [count(proto.messages, "message"), proto.services ? count(proto.services, "service") : "", proto.enums ? count(proto.enums, "enum") : ""].filter(Boolean);
    const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
    return { ...card, lead: `${list[0].toUpperCase()}${list.slice(1)} of the eigna.v1 contracts, with the canonical source.` };
  }
  return card;
}

/** The Eigna lockup for the share images, cut to the height of the symbol. */
export const OG_LOCKUP = { viewBox: "0 0 3327.57 1095.85", mark: LOCKUP_MARK, word: LOCKUP_WORD };
