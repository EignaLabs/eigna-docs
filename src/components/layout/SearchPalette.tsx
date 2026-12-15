import { type KeyboardEvent, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useAssistant } from "@/components/assistant/context";
import { Spark } from "@/components/assistant/Spark";
import { Arrow, Icon } from "@/components/icons/Icon";
import { Method } from "@/components/ui/Method";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { useRoute } from "@/lib/router";
import { TOP_TABS } from "@/lib/routes";
import { type DocSection, isQuestion, loadSections, search, START_HITS, termsOf } from "@/lib/search";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";

const CLOSING_MS = 220;

/** The words that were looked for, in ink; the rest of the line stays quiet. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return text;
  const escaped = terms.filter((t) => t.length > 1).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return text;
  return text.split(new RegExp(`(${escaped.join("|")})`, "gi")).map((part, i) =>
    i % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: a part is its place
      <mark key={i} className="bg-transparent font-[450] text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const { navigate } = useRoute();
  const assistant = useAssistant();
  const [sections, setSections] = useState<DocSection[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TopTabId | "all">("all");
  const [at, setAt] = useState(0);
  const [closing, setClosing] = useState(false);
  const looked = useDeferredValue(query.trim());

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open) {
      setClosing(false);
      setFailed(false);
      if (!el.open) el.showModal();
      input.current?.focus();
      input.current?.select();
      loadSections().then(setSections, () => setFailed(true));
      return;
    }
    if (!el.open) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setClosing(false);
      el.close();
      setQuery("");
      setTab("all");
    }, CLOSING_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  const terms = useMemo(() => termsOf(looked, isQuestion(looked)), [looked]);
  const rows = useMemo(() => {
    if (!looked) return START_HITS.map((h) => ({ ...h, kind: "page" as const, method: undefined as string | undefined, group: "" }));
    const asked = { kind: "ask" as const, href: "", icon: "ask" as const, name: looked, text: "", method: undefined, group: "" };
    const question = isQuestion(looked);
    const hits = sections ? search(sections, looked, { tab, natural: question, limit: question ? 7 : 14 }) : [];
    const found = (hits.length || !sections ? hits : search(sections, looked, { tab, natural: true, limit: 6 })).map((h) => ({
      kind: "page" as const,
      href: h.section.path,
      icon: h.icon,
      name: h.name,
      text: h.text,
      method: h.method,
      group: TOP_TABS.find((t) => t.id === h.tab)?.label ?? "",
    }));
    return question ? [asked, ...found] : [...found, asked];
  }, [looked, sections, tab]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new search starts at its first row
  useEffect(() => setAt(0), [looked, tab]);
  useEffect(() => {
    results.current?.querySelector(`[data-row="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const pick = (row: (typeof rows)[number] | undefined) => {
    if (!row) return;
    onClose();
    if (row.kind === "ask") assistant.open(row.name);
    else navigate(row.href);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setAt((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      pick(rows[at]);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Search the docs"
      className="search"
      data-closing={closing ? "" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="search-box">
        <span className="search-light" aria-hidden="true" />
        <div className="flex h-[72px] items-center gap-4 border-b border-line pr-4 pl-6 text-soft">
          <Icon name="search" size={21} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search, or ask a question"
            aria-label="Search the docs"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={rows[at] ? `search-row-${at}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 border-0 bg-transparent text-[20px] font-light tracking-[-0.012em] text-ink outline-none placeholder:text-faint"
          />
          <button type="button" onClick={onClose} aria-label="Close the search" className="icon-btn">
            <Icon name="close" size={19} />
          </button>
        </div>

        {looked ? (
          <div className="scroll-none relative mx-3 mt-3 flex overflow-x-auto" role="group" aria-label="Where to search">
            <SlidingThumb watch={`${tab}${open}`} />
            {[{ id: "all" as const, label: "Everything" }, ...TOP_TABS].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                data-on={tab === id ? "" : undefined}
                onClick={() => {
                  setTab(id);
                  input.current?.focus();
                }}
                className={cn("relative h-8 shrink-0 rounded-[10px] border-0 bg-transparent px-3 text-[13.5px] whitespace-nowrap transition-colors duration-200", tab === id ? "text-ink" : "text-faint hover:text-ink")}
              >
                <span className="cap block">{label}</span>
              </button>
            ))}
          </div>
        ) : null}

        <ul ref={results} id="search-results" role="listbox" aria-label="Results" className="scroll-thin m-0 max-h-[min(56dvh,520px)] list-none overflow-y-auto overscroll-contain p-2">
          {looked && !sections && !failed ? <li className="px-4 py-5 text-[15px] text-faint">Opening the index</li> : null}
          {looked && (failed || (sections && rows.length === 1)) ? (
            <li className="px-4 pt-5 pb-3 text-[15px] text-soft">{failed ? "The index could not be loaded. Check your connection and try again." : `Nothing found for “${looked}”. The assistant may know more.`}</li>
          ) : null}
          {rows.map((row, i) => (
            <li key={`${row.kind}${row.href}${row.name}`} id={`search-row-${i}`} role="option" aria-selected={i === at} data-row={i} className="search-item" style={{ ["--i" as string]: Math.min(i, 9) }}>
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: the field above moves through the rows and opens them */}
              <div onClick={() => pick(row)} onPointerMove={() => setAt(i)} className={cn("group flex min-h-[60px] cursor-pointer items-center gap-4 rounded-[14px] px-4 py-2.5 transition-colors duration-200", i === at && "bg-fill-2")}>
                <span className={cn("grid w-5 place-items-center transition-colors duration-200", i === at ? "text-ink" : "text-faint")}>{row.kind === "ask" ? <Spark className="h-5" /> : <Icon name={row.icon} size={20} />}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn("flex items-baseline gap-2.5 text-[16px] leading-snug tracking-[-0.006em]", !row.text && "cap")}>
                    {row.method ? <Method name={row.method} /> : null}
                    <span className={cn("text-ink", row.text ? "truncate" : "cap-line")}>{row.kind === "ask" ? <>Ask the assistant: “{row.name}”</> : row.name}</span>
                  </span>
                  {row.text ? (
                    <span className="mt-0.5 block truncate text-[13.5px] text-faint">
                      <Marked text={row.text} terms={terms} />
                    </span>
                  ) : null}
                </span>
                {row.group ? <span className="cap text-[12.5px] whitespace-nowrap text-faint max-sm:hidden">{row.group}</span> : null}
                <Arrow className={cn("text-ink transition-[opacity,translate] duration-400 ease-out", i === at ? "opacity-100" : "-translate-x-1 opacity-0")} />
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-6 border-t border-line px-6 py-3.5 text-[12.5px] text-faint max-sm:hidden" aria-hidden="true">
          <span>Arrow keys to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">Esc to close</span>
        </div>
      </div>
    </dialog>
  );
}
