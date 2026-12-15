import { useEffect, useId, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Method } from "@/components/ui/Method";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { Link, useRoute } from "@/lib/router";
import { getSidebarForTab, normalizePathname, type SidebarGroup, type SidebarLink } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";

const isCount = (hint: string) => /^\d+$/.test(hint);

function Row({ item, current, nested, onPick }: { item: SidebarLink; current: string; nested?: boolean; onPick?: () => void }) {
  const on = !item.href.includes("#") && normalizePathname(item.href) === current;
  return (
    <li>
      <Link
        href={item.href}
        onClick={onPick}
        data-on={on ? "" : undefined}
        aria-current={on ? "page" : undefined}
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
function FoldingGroup({ group, current, onPick }: { group: SidebarGroup; current: string; onPick?: () => void }) {
  const holds = group.items.some((i) => normalizePathname(i.href) === current);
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
            <Row key={item.href} item={item} current={current} nested onPick={onPick} />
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
  return (
    <div className="relative">
      <SlidingThumb watch={pathname} />
      <div className="relative">
        {groups.map((group, n) =>
          group.icon ? (
            <FoldingGroup key={group.title} group={group} current={pathname} onPick={onPick} />
          ) : (
            <div key={group.title} className={cn(n > 0 && "mt-8", groups[n + 1]?.icon && "mb-1")}>
              <p className="mb-1.5 px-3 text-[13px] text-faint">{group.title}</p>
              <ul className="m-0 list-none p-0">
                {group.items.map((item) => (
                  <Row key={item.href} item={item} current={pathname} onPick={onPick} />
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
