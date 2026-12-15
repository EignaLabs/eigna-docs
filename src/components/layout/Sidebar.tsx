import { useEffect, useId, useState } from "react";
import { useToc } from "@/components/layout/Toc";
import { Icon } from "@/components/icons/Icon";
import { Method } from "@/components/ui/Method";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { Link, useRoute } from "@/lib/router";
import { choose } from "@/lib/section";
import { getSidebarForTab, normalizePathname, type SidebarGroup, type SidebarLink } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";

const isCount = (hint: string) => /^\d+$/.test(hint);

const pathOf = (href: string) => normalizePathname(href.split("#")[0]);
const sectionOf = (href: string) => href.split("#")[1] ?? null;

/**
 * The row of the place being read. A row may name a section of the open page: it is the chosen one from that section
 * on, until the next such row. Before the first of them, the row of the page itself.
 */
function useChosenRow(groups: SidebarGroup[], pathname: string): string | null {
  const { entries, active } = useToc();
  const rows = groups.flatMap((g) => g.items).filter((i) => pathOf(i.href) === pathname);
  const at = entries.findIndex((e) => e.id === active);
  let chosen = rows.find((i) => !sectionOf(i.href))?.href ?? null;
  for (const row of rows) {
    const k = entries.findIndex((e) => e.id === sectionOf(row.href));
    if (k >= 0 && at >= 0 && k <= at) chosen = row.href;
  }
  return chosen;
}

function Row({ item, chosen, nested, onPick }: { item: SidebarLink; chosen: string | null; nested?: boolean; onPick?: () => void }) {
  const on = item.href === chosen;
  const section = sectionOf(item.href);
  return (
    <li>
      <Link
        href={item.href}
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) choose(section);
          onPick?.();
        }}
        data-on={on ? "" : undefined}
        aria-current={on ? (section ? "location" : "page") : undefined}
        className={cn(
          "group relative flex min-h-[38px] items-center gap-3 rounded-[10px] px-3 py-[12px] text-[14.5px] leading-[1.35] transition-colors duration-200",
          nested && "pl-[42px] text-[14px]",
          on ? "text-ink" : "text-soft hover:text-ink",
        )}
      >
        {item.icon ? <Icon name={item.icon} size={18} className={cn("transition-colors duration-200", on ? "text-ink" : "text-faint group-hover:text-ink")} /> : null}
        <span className="flex min-w-0 flex-1 items-baseline gap-3">
          <span className="cap min-w-0 flex-1 [overflow-wrap:anywhere]">{item.label}</span>
          {item.hint ? (
            isCount(item.hint) ? (
              <span className="cap text-[12.5px] tabular-nums text-faint">{item.hint}</span>
            ) : (
              <Method name={item.hint} className="text-[11.5px]" />
            )
          ) : null}
        </span>
      </Link>
    </li>
  );
}

/** A group that folds: the endpoints of one topic. It opens by itself when the open page is one of them. */
function FoldingGroup({ group, current, chosen, onPick }: { group: SidebarGroup; current: string; chosen: string | null; onPick?: () => void }) {
  const holds = group.items.some((i) => pathOf(i.href) === current);
  const [open, setOpen] = useState(holds);
  const id = useId();
  useEffect(() => {
    if (holds) setOpen(true);
  }, [holds]);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "group flex min-h-[38px] w-full items-center gap-3 rounded-[10px] border-0 bg-transparent px-3 py-[12px] text-left text-[14.5px] leading-[1.35] transition-colors duration-200",
          holds ? "text-ink" : "text-soft hover:text-ink",
        )}
      >
        {group.icon ? <Icon name={group.icon} size={18} className={cn("transition-colors duration-200", holds ? "text-ink" : "text-faint group-hover:text-ink")} /> : null}
        <span className="cap flex-1">{group.title}</span>
        <Icon name="chevron-down" size={16} className={cn("text-faint transition-transform duration-500 ease-out", !open && "-rotate-90")} />
      </button>
      <div id={id} className="fold" data-open={open ? "" : undefined}>
        <ul className="m-0 list-none p-0">
          {group.items.map((item) => (
            <Row key={item.href} item={item} chosen={chosen} nested onPick={onPick} />
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The pages of one section. Used beside the page and inside the phone menu. */
export function SectionNav({ tab, onPick }: { tab: TopTabId; onPick?: () => void }) {
  const { pathname } = useRoute();
  const groups = getSidebarForTab(tab);
  const chosen = useChosenRow(groups, pathname);
  return (
    <div className="relative">
      <SlidingThumb watch={chosen ?? pathname} />
      <div className="relative">
        {groups.map((group, n) =>
          group.icon ? (
            <FoldingGroup key={group.title} group={group} current={pathname} chosen={chosen} onPick={onPick} />
          ) : (
            <div key={group.title} className={cn(n > 0 && "mt-8", groups[n + 1]?.icon && "mb-1")}>
              <p className="mb-1.5 px-3 text-[13px] text-faint">{group.title}</p>
              <ul className="m-0 list-none p-0">
                {group.items.map((item) => (
                  <Row key={item.href} item={item} chosen={chosen} onPick={onPick} />
                ))}
              </ul>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

export function Sidebar({ tab }: { tab: TopTabId }) {
  return (
    <aside aria-label="Pages in this section" className="hidden lg:block">
      {/* the rows reach 12 px past the logo's edge, so their icons stand exactly under it */}
      <div className="scroll-thin sticky top-[var(--header)] -ml-3 h-[calc(100dvh-var(--header))] overflow-y-auto overscroll-contain pt-9 pr-2 pb-16">
        <SectionNav key={tab} tab={tab} />
      </div>
    </aside>
  );
}
