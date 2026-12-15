import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useAssistant } from "@/components/assistant/context";
import { Icon } from "@/components/icons/Icon";
import { SearchKeys } from "@/components/layout/SearchKeys";
import { SearchRow } from "@/components/layout/SearchRow";
import { registerInlineSearch } from "@/components/layout/search-context";
import { Kbd, useShortcut } from "@/components/ui/Kbd";
import { useRoute } from "@/lib/router";
import { type SearchRowData, useDocsSearch } from "@/lib/use-docs-search";
import { cn } from "@/lib/utils";

/** Room for the bar at the top, so a field "in view" is not hidden under it. */
const BAR = 72;

/**
 * The search on the start page works where it stands: the field takes the typing and the results open right under it.
 * While it is in view, ⌘K and / type into it as well.
 */
export function HeroSearch() {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [primed, setPrimed] = useState(false);
  const search = useDocsSearch({ active: primed, limit: 8 });
  const { rows, at, setAt, move, terms, query, setQuery, loading, empty, failed, looked } = search;
  const { navigate } = useRoute();
  const assistant = useAssistant();
  const shortcut = useShortcut("K");

  useEffect(
    () =>
      registerInlineSearch(() => {
        const el = input.current;
        if (!el) return false;
        const { top, bottom } = el.getBoundingClientRect();
        if (bottom < BAR || top > window.innerHeight - 40) return false;
        el.focus({ preventScroll: true });
        el.select();
        return true;
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    list.current?.querySelector(`[data-row="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const show = () => {
    setPrimed(true);
    setOpen(true);
  };

  /** On a phone the field moves up under the bar, so the results have the room under it. */
  const makeRoom = () => {
    const el = box.current;
    if (!el || window.innerWidth >= 1024) return;
    const top = el.getBoundingClientRect().top + window.scrollY - BAR - 12;
    if (Math.abs(window.scrollY - top) > 8) window.scrollTo({ top, behavior: "smooth" });
  };

  const pick = (row: SearchRowData | undefined) => {
    if (!row) return;
    setOpen(false);
    input.current?.blur();
    if (row.kind === "ask") assistant.open(row.name);
    else navigate(row.href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (open) pick(rows[at]);
      else show();
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) setQuery("");
      else {
        setOpen(false);
        input.current?.blur();
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={box} className="hero-search relative" data-open={open ? "" : undefined}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a press anywhere on the field puts the caret in it */}
      <div
        className="hero-search-field group flex h-16 w-full items-center gap-4 rounded-[20px] pr-3 pl-6 text-soft"
        onPointerDown={(e) => {
          if (e.target instanceof HTMLElement && !e.target.closest("input, button")) {
            e.preventDefault();
            input.current?.focus();
          }
        }}
      >
        <Icon name="search" size={21} className="shrink-0 transition-colors duration-200 group-focus-within:text-ink" />
        <input
          ref={input}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            show();
          }}
          onFocus={() => {
            show();
            makeRoom();
          }}
          onPointerEnter={() => setPrimed(true)}
          onKeyDown={onKeyDown}
          placeholder="Search, or ask a question"
          aria-label="Search the docs"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="hero-search-results"
          aria-activedescendant={open && rows[at] ? `hero-search-row-${at}` : undefined}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          type="search"
          className="hero-search-input min-w-0 flex-1 border-0 bg-transparent text-[17px] font-light tracking-[-0.01em] text-ink outline-none placeholder:text-soft"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear the search"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="icon-btn size-9 text-faint hover:text-ink"
          >
            <Icon name="close" size={17} />
          </button>
        ) : (
          <Kbd className="mr-1">{shortcut}</Kbd>
        )}
      </div>

      {open ? (
        <div className="hero-search-panel">
          <ul ref={list} id="hero-search-results" role="listbox" aria-label="Results" className="scroll-thin m-0 max-h-[min(52dvh,452px)] list-none overflow-y-auto overscroll-contain p-2">
            {!looked ? <li className="px-4 pt-3 pb-2 text-[12.5px] text-faint">Start here</li> : null}
            {loading ? <li className="px-4 py-4 text-[15px] text-faint">Opening the index</li> : null}
            {empty ? (
              <li className="px-4 pt-4 pb-2 text-[15px] text-soft">{failed ? "The index could not be loaded. Check your connection and try again." : `Nothing found for “${looked}”. The assistant may know more.`}</li>
            ) : null}
            {rows.map((row, i) => (
              <SearchRow
                key={`${row.kind}${row.href}${row.name}`}
                row={row}
                index={i}
                idPrefix="hero-search-row"
                current={i === at}
                terms={terms}
                compact
                onPick={() => pick(row)}
                onHover={() => setAt(i)}
              />
            ))}
          </ul>
          <SearchKeys className={cn("border-t border-line px-5 py-3")} />
        </div>
      ) : null}
    </div>
  );
}
