import { useCopy } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

/** Two sheets that become a check: the check draws itself. */
export function CopyGlyph({ copied, size = 16 }: { copied: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="copy-glyph shrink-0" data-copied={copied ? "" : undefined} aria-hidden="true">
      <g className="sheets">
        <rect width="14" height="14" x="8" y="8" rx="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </g>
      <path className="check" d="M20 6 9 17l-5-5" pathLength={1} />
    </svg>
  );
}

export function CopyButton({ text, label = "Copy", className }: { text: string | (() => string); label?: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(typeof text === "function" ? text() : text)}
      className={cn("inline-flex h-9 items-center gap-2 rounded-[10px] border-0 bg-transparent px-2.5 text-[13px] text-faint transition-colors duration-200 hover:bg-fill-2 hover:text-ink", className)}
    >
      <CopyGlyph copied={copied} />
      <span aria-live="polite" className="cap">{copied ? "Copied" : label}</span>
    </button>
  );
}
