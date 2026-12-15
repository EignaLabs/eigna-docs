import { Spark } from "@/components/assistant/Spark";
import { Arrow, Icon } from "@/components/icons/Icon";
import { Method } from "@/components/ui/Method";
import type { SearchRowData } from "@/lib/use-docs-search";
import { cn } from "@/lib/utils";

/** The words that were looked for, in ink; the rest of the line stays quiet. */
export function Marked({ text, terms }: { text: string; terms: string[] }) {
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

/** One result, as the dialog and the start page show it. The field above it moves through the rows. */
export function SearchRow({
  row,
  index,
  idPrefix,
  current,
  terms,
  compact = false,
  onPick,
  onHover,
}: {
  row: SearchRowData;
  index: number;
  idPrefix: string;
  current: boolean;
  terms: string[];
  compact?: boolean;
  onPick: () => void;
  onHover: () => void;
}) {
  return (
    <li id={`${idPrefix}-${index}`} role="option" aria-selected={current} data-row={index} className="search-item" style={{ ["--i" as string]: Math.min(index, 9) }}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the field above moves through the rows and opens them */}
      <div
        onClick={onPick}
        onPointerMove={onHover}
        className={cn(
          "group flex cursor-pointer items-center gap-4 rounded-[14px] px-4 transition-colors duration-200",
          compact ? "min-h-[54px] py-2" : "min-h-[60px] py-2.5",
          current && "bg-fill-2",
        )}
      >
        <span className={cn("grid w-5 place-items-center transition-colors duration-200", current ? "text-ink" : "text-faint")}>{row.kind === "ask" ? <Spark className="h-5" /> : <Icon name={row.icon as Exclude<typeof row.icon, "ask">} size={20} />}</span>
        <span className="min-w-0 flex-1">
          <span className={cn("flex items-baseline gap-2.5 leading-snug tracking-[-0.006em]", compact ? "text-[15.5px]" : "text-[16px]", !row.text && "cap")}>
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
        <Arrow className={cn("text-ink transition-[opacity,translate] duration-400 ease-out", current ? "opacity-100" : "-translate-x-1 opacity-0")} />
      </div>
    </li>
  );
}
