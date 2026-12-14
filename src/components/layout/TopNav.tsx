import { ExternalLink, Menu, Moon, Search, Sun } from "lucide-react";
import { TOP_TABS } from "@/lib/routes";
import type { DocsTheme } from "@/lib/theme";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface TopNavProps {
  activeTab: TopTabId;
  theme: DocsTheme;
  onNavigate: (href: string) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
}

export function TopNav({
  activeTab,
  theme,
  onNavigate,
  onToggleTheme,
  onOpenSearch,
  onOpenMobileMenu,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden"
          >
            <Menu className="h-4.5 w-4.5" />
          </Button>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="flex shrink-0 items-center gap-2.5 rounded-[3px]"
          >
            <img
              src={theme === "dark" ? "/logo/dark.svg" : "/logo/light.svg"}
              alt="Eigna"
              className="h-5 w-auto"
            />
            <span className="rounded-[3px] border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[11px] font-normal text-ink-secondary">
              Docs
            </span>
          </a>

          <nav aria-label="Primary documentation sections" className="hidden items-center gap-1 pl-3 xl:flex">
            {TOP_TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tab.href);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[13px] font-normal transition-colors whitespace-nowrap",
                    active
                      ? "border border-hairline-strong bg-surface text-ink"
                      : "border border-transparent text-ink-secondary hover:text-ink",
                  )}
                >
                  {tab.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-8 items-center gap-2 rounded-[3px] border border-hairline bg-surface px-2.5 text-xs text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink cursor-pointer"
            aria-label="Search documentation"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search docs, ACP, MCP, API...</span>
            <kbd className="hidden rounded-[2px] border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
              ⌘K
            </kbd>
          </button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <div className="hidden items-center gap-1 border-l border-hairline pl-2 md:flex">
            <a
              href="https://bots.eigna.ai"
              target="_blank"
              rel="noreferrer"
              className="rounded-full px-2.5 py-1 text-xs font-normal text-ink-secondary transition-colors hover:text-ink"
            >
              Eigna Bots
            </a>
            <a
              href="https://github.com/EignaLabs"
              target="_blank"
              rel="noreferrer"
              className="rounded-full px-2.5 py-1 text-xs font-normal text-ink-secondary transition-colors hover:text-ink"
            >
              GitHub
            </a>
            <a
              href="https://app.eigna.ai"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded-full bg-ink px-3 text-xs font-normal text-canvas transition-opacity hover:opacity-90"
            >
              <span>Open App</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Tablet and mobile tab strip so all sections stay one tap away */}
      <nav
        aria-label="Documentation section tabs"
        className="doc-scroll flex items-center gap-1 overflow-x-auto border-t border-hairline px-4 py-1.5 xl:hidden"
      >
        {TOP_TABS.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <a
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(tab.href);
              }}
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-xs font-normal transition-colors whitespace-nowrap",
                active
                  ? "border border-hairline-strong bg-surface text-ink"
                  : "border border-transparent text-ink-secondary hover:text-ink",
              )}
            >
              {tab.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
