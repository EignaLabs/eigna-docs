import { type ReactNode, useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/icons/Icon";
import { CopyButton } from "@/components/ui/CopyButton";
import { CodeLines } from "@/components/ui/code-block";
import { Link, prefersReducedMotion } from "@/lib/router";
import { findPage } from "@/lib/routes";

const LINK = /\[([^\]\n]{1,140})\]\(([^)\s]{1,220})\)/g;
const ITEM = /^(?:[-*•]|\d+[.)])\s+(.*)$/;
const ONLY_LINKS = /^(?:[-*•]\s+)?(?:\[[^\]\n]{1,140}\]\([^)\s]{1,220}\)[\s,.]*)+$/;
const ELSEWHERE = new Set(["https://www.eigna.ai", "https://bots.eigna.ai", "https://app.eigna.ai", "https://bots.eigna.ai/pricing", "https://github.com/EignaLabs/eigna-sdks"]);

/** A link from an answer, or null: only pages of the docs, their contract files and Eigna's own addresses pass. */
export function safeHref(raw: string): string | null {
  const href = raw.trim().replace(/^https:\/\/docs\.eigna\.ai(?=\/)/, "");
  if (/[\\\s<>"'`]/.test(href) || href.startsWith("//")) return null;
  if (ELSEWHERE.has(href.replace(/\/+$/, ""))) return href;
  if (/^\/contracts\/[\w./-]+$/.test(href) && !href.includes("..")) return href;
  const [path, hash] = href.split("#");
  if (!path.startsWith("/") || !findPage(path)) return null;
  return hash && /^[\w.-]+$/.test(hash) ? `${path}#${hash}` : path;
}

/** The copy rules of the site as a safety net: dashes and middle dots a model might still write become commas. */
const tidy = (text: string) =>
  text
    .replace(/(\d)\s*[–—]\s*(\d)/g, "$1 to $2")
    .replace(/\s*[–—]\s*/g, ", ")
    .replace(/\s+·\s+/g, ", ");

type Block = { kind: "text"; text: string } | { kind: "list"; items: string[]; ordered: boolean } | { kind: "code"; lang: string; text: string; open: boolean };

function parse(source: string): { blocks: Block[]; links: { href: string; label: string }[] } {
  const blocks: Block[] = [];
  const links: { href: string; label: string }[] = [];
  let code: Extract<Block, { kind: "code" }> | null = null;
  for (const raw of source.split("\n")) {
    const fence = raw.match(/^\s*```([\w+-]*)/);
    if (fence) {
      if (code) {
        code.open = false;
        code = null;
      } else {
        code = { kind: "code", lang: fence[1] || "text", text: "", open: true };
        blocks.push(code);
      }
      continue;
    }
    if (code) {
      code.text += `${code.text ? "\n" : ""}${raw}`;
      continue;
    }
    const line = tidy(raw.trim());
    const last = blocks.at(-1);
    if (!line) {
      if (last?.kind === "text" && last.text) blocks.push({ kind: "text", text: "" });
      continue;
    }
    if (ONLY_LINKS.test(line)) {
      for (const m of line.matchAll(LINK)) {
        const href = safeHref(m[2]);
        if (href && !links.some((l) => l.href === href)) links.push({ href, label: m[1] });
      }
      continue;
    }
    const item = line.match(ITEM);
    const plain = line.replace(/^#{1,6}\s+/, "");
    if (item) {
      if (last?.kind === "list") last.items.push(item[1]);
      else blocks.push({ kind: "list", items: [item[1]], ordered: /^\d/.test(line) });
    } else if (last?.kind === "text") last.text = `${last.text} ${plain}`.trim();
    else blocks.push({ kind: "text", text: plain });
  }
  return { blocks: blocks.filter((b) => b.kind !== "text" || b.text), links: links.slice(0, 4) };
}

/** Names in backticks, bold words and links. Everything becomes React elements, never HTML. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]{1,140}\]\([^)\s]{1,220}\))/g).map((part, i) => {
    const key = `${i}-${part.length}`;
    if (/^`[^`]+`$/.test(part)) return <code key={key} className="term font-sans">{part.slice(1, -1)}</code>;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeHref(link[2]);
      return href ? (
        <Link key={key} href={href} className="link-text">
          {link[1]}
        </Link>
      ) : (
        link[1]
      );
    }
    return part.replace(/\*\*/g, "");
  });
}

/** Letters a second at rest, and how much faster for every letter still waiting. */
const PACE = 120;
const CATCH_UP = 3;

function useTypewriter(text: string, streaming: boolean): { shown: string; typing: boolean } {
  const [instant] = useState(() => !streaming || prefersReducedMotion());
  const [count, setCount] = useState(0);
  const at = useRef(0);
  const target = text.length;
  useEffect(() => {
    if (instant || at.current >= target) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      at.current = Math.min(target, at.current + (PACE + (target - at.current) * CATCH_UP) * dt);
      setCount(Math.floor(at.current));
      if (at.current < target) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, instant]);
  return instant ? { shown: text, typing: false } : { shown: text.slice(0, count), typing: streaming || count < target };
}

export function Answer({ text, streaming, onTyping, children }: { text: string; streaming: boolean; onTyping?: (typing: boolean) => void; children?: ReactNode }) {
  const { shown, typing } = useTypewriter(text, streaming);
  useEffect(() => onTyping?.(typing), [typing, onTyping]);
  // While it is written, an unfinished link shows only its words.
  const { blocks, links } = parse(typing ? shown.replace(/\[([^\]\n]*)(\]\([^)\s]*)?$/, "$1") : shown);
  const caret = typing ? <span aria-hidden="true" className="da-caret" /> : null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {blocks.map((block, i) => {
        const end = i === blocks.length - 1 ? caret : null;
        // biome-ignore-start lint/suspicious/noArrayIndexKey: an answer only grows at its end, so the place is the identity
        if (block.kind === "code")
          return (
            <div key={i} className="overflow-hidden rounded-[14px] bg-fill">
              <div className="flex items-center justify-between py-1 pr-1.5 pl-4 text-[13px] text-faint">
                <span>{({ bash: "Shell", ts: "TypeScript", typescript: "TypeScript", python: "Python", rust: "Rust", json: "JSON", protobuf: "Protobuf" } as Record<string, string>)[block.lang] ?? "Example"}</span>
                <CopyButton text={block.text} className="h-8" />
              </div>
              <div className="code-scroll scroll-thin max-h-[320px] [&_.code]:text-[12.5px] [&_.code]:pt-1 [&_.code-line]:px-4">
                <CodeLines code={block.text} language={block.lang} />
              </div>
            </div>
          );
        if (block.kind === "list")
          return (
            <ul key={i} className={`m-0 grid gap-1.5 pl-5 marker:text-faint ${block.ordered ? "list-decimal" : "list-disc"}`}>
              {block.items.map((item, k) => (
                <li key={k} className="pl-0.5">
                  {inline(item)}
                  {k === block.items.length - 1 ? end : null}
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {inline(block.text)}
            {end}
          </p>
        );
        // biome-ignore-end lint/suspicious/noArrayIndexKey: as above
      })}
      {links.length && !typing ? (
        <ul className="m-0 mt-1 grid list-none border-t border-line p-0">
          {links.map((l) => (
            <li key={l.href} className="da-rise border-b border-line">
              <Link href={l.href} className="group flex items-center justify-between gap-4 py-[18px] text-[14.5px] text-soft transition-colors duration-200 hover:text-ink">
                <span className="cap min-w-0">{l.label}</span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {typing ? null : children}
    </div>
  );
}
