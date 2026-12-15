import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { go, useToc } from "@/components/layout/Toc";
import { cn } from "@/lib/utils";

/** Below the header on phones and tablets: where you are on the page, and the way to its other parts. */
export function PageBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { entries, active } = useToc();
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const title = entries.find((e) => e.id === active)?.title ?? "On this page";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!host.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={host} data-index="skip" className={cn("sticky top-[var(--header)] z-30 border-b border-line bg-[color-mix(in_srgb,var(--bg-0)_95%,transparent)] backdrop-blur-xl xl:hidden", entries.length < 2 && "lg:hidden")}>
      <div className="shell flex h-12 items-center justify-between gap-4 lg:justify-end">
        <button type="button" onClick={onOpenMenu} className="-ml-1 inline-flex h-11 items-center gap-2.5 border-0 bg-transparent p-1 text-[14px] text-soft lg:hidden">
          <Icon name="outline" size={18} />
          <span className="cap">Pages</span>
        </button>
        {entries.length > 1 ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="-mr-1 inline-flex h-11 min-w-0 items-center gap-2 border-0 bg-transparent p-1 text-[14px] text-ink"
          >
            <span className="cap-line">{title}</span>
            <Icon name="chevron-down" size={16} className={cn("text-faint transition-transform duration-500 ease-out", open && "rotate-180")} />
          </button>
        ) : null}
      </div>
      <div className="fold absolute inset-x-0 top-full bg-canvas" data-open={open ? "" : undefined}>
        <div className={cn("border-line", open && "border-b")}>
          <ol className="shell m-0 max-h-[60dvh] list-none overflow-y-auto py-3">
            {entries.map((e) => (
              <li key={e.id}>
                <a
                  href={`#${e.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    setOpen(false);
                    go(e.id);
                  }}
                  className={cn("block py-2.5 text-[15.5px]", e.id === active ? "text-ink" : "text-soft")}
                >
                  {e.title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
