import { ExternalLink, X } from "lucide-react";
import { getSidebarForTab, normalizePathname } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  activeTab: TopTabId;
  pathname: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (href: string) => void;
}

function SidebarContent({
  activeTab,
  pathname,
  onNavigate,
}: {
  activeTab: TopTabId;
  pathname: string;
  onNavigate: (href: string) => void;
}) {
  const groups = getSidebarForTab(activeTab);
  const current = normalizePathname(pathname);

  return (
    <div className="space-y-6 py-5">
      {groups.map((group) => (
        <div key={group.title}>
          <div className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {group.title}
          </div>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const target = normalizePathname(item.href);
              const isActive = !item.href.includes("#") && current === target;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.href);
                    }}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors",
                      isActive
                        ? "bg-surface-elevated font-medium text-ink ring-1 ring-hairline-strong"
                        : "text-ink-secondary hover:bg-surface-subtle hover:text-ink",
                    )}
                  >
                    <span className={cn("min-w-0 truncate", item.mono && "font-mono text-[12px]")}>
                      {item.label}
                    </span>
                    {item.badge ? (
                      <Badge
                        variant={methodBadgeVariant(item.badge)}
                        className="shrink-0 px-1.5 py-0 text-[10px]"
                      >
                        {item.badge}
                      </Badge>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Sidebar({
  activeTab,
  pathname,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}: SidebarProps) {
  return (
    <>
      {/* Desktop persistent left rail */}
      <aside
        aria-label="Section navigation"
        className="doc-scroll hidden w-64 shrink-0 border-r border-hairline pr-3 lg:sticky lg:top-14 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto xl:w-72"
      >
        <SidebarContent activeTab={activeTab} pathname={pathname} onNavigate={onNavigate} />
      </aside>

      {/* Mobile slide-over drawer (<lg) */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-full w-[min(86vw,320px)] flex-col border-r border-hairline bg-canvas shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Navigation
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onCloseMobile}
                aria-label="Close navigation drawer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="doc-scroll flex-1 overflow-y-auto px-3">
              <SidebarContent
                activeTab={activeTab}
                pathname={pathname}
                onNavigate={(href) => {
                  onCloseMobile();
                  onNavigate(href);
                }}
              />
            </div>
            <div className="flex items-center justify-between border-t border-hairline px-4 py-3 text-xs text-ink-secondary">
              <a href="https://eigna.ai" target="_blank" rel="noreferrer" className="hover:text-ink">
                eigna.ai
              </a>
              <a href="https://github.com/EignaLabs" target="_blank" rel="noreferrer" className="hover:text-ink">
                GitHub
              </a>
              <a
                href="https://app.eigna.ai"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-ink"
              >
                app.eigna.ai
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
