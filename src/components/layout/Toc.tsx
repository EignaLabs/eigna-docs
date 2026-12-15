import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { outline, type TocEntry } from "@/lib/outline";
import { scrollToId, useRoute } from "@/lib/router";
import { choose, useChosenSection } from "@/lib/section";
import { cn } from "@/lib/utils";

/** The headings of the open page, and the one being read. */
export function useToc(): { entries: TocEntry[]; active: string | null } {
  const { pathname } = useRoute();
  const [entries, setEntries] = useState<TocEntry[]>(outline.toc[pathname] ?? []);
  const [active, setActive] = useState<string | null>(null);
  const chosen = useChosenSection();

  useEffect(() => {
    // a link straight to a section: that one is being read, even if the page ends before it reaches the top
    const named = decodeURIComponent(window.location.hash.slice(1));
    choose(named && document.getElementById(named)?.dataset.section !== undefined ? named : null);
    const read = () =>
      Array.from(document.querySelectorAll<HTMLElement>("#main-content [data-section]:not([data-toc='skip'])"), (el) => ({
        id: el.id,
        title: el.dataset.section ?? "",
      }));
    setEntries(outline.toc[pathname] ?? read());
    let frame = 0;
    const update = () => {
      frame = 0;
      const now = read();
      setEntries((old) => (old.length === now.length && old.every((e, i) => e.id === now[i].id) ? old : now));
      const line = window.innerHeight * 0.3;
      let current: string | null = null;
      for (const { id } of now) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY) <= line) current = id;
      }
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(end && window.scrollY > 0 ? (now.at(-1)?.id ?? null) : (current ?? now[0]?.id ?? null));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(update);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [pathname]);

  return { entries, active: chosen && entries.some((e) => e.id === chosen) ? chosen : active };
}

export function go(id: string) {
  window.history.replaceState(null, "", `#${id}`);
  choose(id);
  scrollToId(id);
}

export function Toc({ onAsk }: { onAsk: () => void }) {
  const { entries, active } = useToc();
  const list = useRef<HTMLOListElement>(null);
  const at = entries.findIndex((e) => e.id === active);
  const [mark, setMark] = useState<{ y: number; h: number } | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the entries set where the mark stands
  useEffect(() => {
    const row = list.current?.children[at] as HTMLElement | undefined;
    setMark(row ? { y: row.offsetTop, h: row.offsetHeight } : null);
  }, [at, entries]);

  return (
    <aside aria-label="On this page" className="hidden xl:block" data-index="skip">
      <div className="scroll-thin sticky top-[var(--header)] max-h-[calc(100dvh-var(--header))] overflow-y-auto pt-11 pb-28">
        {entries.length > 1 ? (
          <>
            <p className="mb-4 text-[13px] text-faint">On this page</p>
            <div className="relative">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-line" />
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 w-px bg-ink transition-[transform,height,opacity] duration-600 ease-out"
                style={{ transform: `translateY(${mark?.y ?? 0}px)`, height: mark?.h ?? 0, opacity: mark ? 1 : 0 }}
              />
              <ol ref={list} className="relative m-0 list-none p-0">
                {entries.map((e) => (
                  <li key={e.id}>
                    <a
                      href={`#${e.id}`}
                      aria-current={e.id === active ? "location" : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        go(e.id);
                      }}
                      className={cn(
                        "block py-1.5 pl-4 text-[13.5px] leading-[1.45] transition-colors duration-200",
                        e.id === active ? "text-ink" : "text-faint hover:text-ink",
                      )}
                    >
                      {e.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </>
        ) : null}
        <button
          type="button"
          onClick={onAsk}
          className={cn(
            "inline-flex items-center gap-2.5 border-0 bg-transparent p-0 text-left text-[13.5px] text-faint transition-colors duration-200 hover:text-ink",
            entries.length > 1 && "mt-7",
          )}
        >
          <Icon name="ask" size={16} />
          <span className="cap">Ask about this page</span>
        </button>
      </div>
    </aside>
  );
}
