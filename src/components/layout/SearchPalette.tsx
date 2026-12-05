import { CornerDownLeft, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getSearchIndex } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}

export function SearchPalette({ open, onClose, onNavigate }: SearchPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const index = useMemo(() => getSearchIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 14);
    const tokens = q.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 24);
  }, [index, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const pick = (href: string) => {
    setQuery("");
    onClose();
    onNavigate(href);
  };

  const isPointerOutside = (clientX: number, clientY: number) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="search-palette-title"
      onClose={() => {
        if (open) onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isPointerOutside(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isPointerOutside(e.clientX, e.clientY)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className="m-auto mt-[10vh] w-[min(640px,calc(100vw-24px))] rounded-2xl border border-hairline-strong bg-surface p-0 text-ink shadow-2xl"
    >
      <h1 id="search-palette-title" className="sr-only">
        Search Eigna documentation
      </h1>
      <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSelectedIndex((prev) =>
                results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
              );
            } else if (e.key === "Enter" && results[selectedIndex]) {
              e.preventDefault();
              pick(results[selectedIndex].path);
            }
          }}
          placeholder="Search endpoints, WebSocket channels, Protobuf messages, or docs..."
          aria-label="Search documentation"
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="doc-scroll max-h-[60vh] overflow-y-auto p-2">
        {results.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-ink-muted">
            No matching documentation pages, REST endpoints, or Protobuf symbols for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <ul className="space-y-0.5">
            {results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => pick(item.path)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer",
                      active ? "bg-surface-elevated ring-1 ring-hairline-strong" : "hover:bg-surface-subtle",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {item.badge ? (
                          <Badge variant={methodBadgeVariant(item.badge)} className="px-1.5 py-0 text-[10px]">
                            {item.badge}
                          </Badge>
                        ) : null}
                        <span className="truncate font-mono text-[13px] font-medium text-ink">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ink-secondary">{item.subtitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="hidden text-[11px] text-ink-muted sm:inline">{item.category}</span>
                      {active ? <CornerDownLeft className="h-3.5 w-3.5 text-ink-muted" /> : null}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-hairline px-4 py-2 text-[11px] text-ink-muted">
        <span>↑↓ to navigate · ↵ to jump</span>
        <span>Esc to close</span>
      </div>
    </dialog>
  );
}
