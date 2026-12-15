import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useAssistant } from "@/components/assistant/context";
import { Icon } from "@/components/icons/Icon";
import { SearchKeys } from "@/components/layout/SearchKeys";
import { SearchRow } from "@/components/layout/SearchRow";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { useRoute } from "@/lib/router";
import { TOP_TABS } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";
import { type SearchRowData, useDocsSearch } from "@/lib/use-docs-search";
import { cn } from "@/lib/utils";

const CLOSING_MS = 220;

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const { navigate } = useRoute();
  const assistant = useAssistant();
  const [tab, setTab] = useState<TopTabId | "all">("all");
  const [closing, setClosing] = useState(false);
  const { query, setQuery, looked, rows, terms, at, setAt, move, loading, empty, failed } = useDocsSearch({ active: open, tab });

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open) {
      setClosing(false);
      if (!el.open) el.showModal();
      input.current?.focus();
      input.current?.select();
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
  }, [open, setQuery]);

  useEffect(() => {
    results.current?.querySelector(`[data-row="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const pick = (row: SearchRowData | undefined) => {
    if (!row) return;
    onClose();
    if (row.kind === "ask") assistant.open(row.name);
    else navigate(row.href);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      move(e.key === "ArrowDown" ? 1 : -1);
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
          {loading ? <li className="px-4 py-5 text-[15px] text-faint">Opening the index</li> : null}
          {empty ? (
            <li className="px-4 pt-5 pb-3 text-[15px] text-soft">{failed ? "The index could not be loaded. Check your connection and try again." : `Nothing found for “${looked}”. The assistant may know more.`}</li>
          ) : null}
          {rows.map((row, i) => (
            <SearchRow key={`${row.kind}${row.href}${row.name}`} row={row} index={i} idPrefix="search-row" current={i === at} terms={terms} onPick={() => pick(row)} onHover={() => setAt(i)} />
          ))}
        </ul>

        <SearchKeys className="border-t border-line px-6 py-3.5" />
      </div>
    </dialog>
  );
}
