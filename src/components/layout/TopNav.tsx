import { useEffect, useState } from "react";
import { DocsBrand } from "@/components/brand/Brand";
import { Icon } from "@/components/icons/Icon";
import { ThemeToggle } from "@/components/layout/ThemeSwitch";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { Link, useRoute } from "@/lib/router";
import { findPage, resolveTopTab, TOP_TABS } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The shortcut as this device writes it. */
export function useShortcut(key: string): string {
  const [label, setLabel] = useState(`⌘${key}`);
  useEffect(() => {
    if (!/mac|iphone|ipad/i.test(navigator.platform)) setLabel(`Ctrl ${key}`);
  }, [key]);
  return label;
}

export function TopNav({ onOpenSearch, onOpenMenu, menuOpen }: { onOpenSearch: () => void; onOpenMenu: () => void; menuOpen: boolean }) {
  const { pathname, pending } = useRoute();
  const active = findPage(pathname) ? resolveTopTab(pathname) : null;
  const [scrolled, setScrolled] = useState(false);
  const shortcut = useShortcut("K");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[color-mix(in_srgb,var(--bg-0)_94%,transparent)] backdrop-blur-xl backdrop-saturate-150">
      <div className="shell grid h-[var(--header)] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Link href="/" className="inline-flex min-h-11 items-center justify-self-start rounded-[10px]" aria-label="Eigna Docs, start page">
          <DocsBrand />
        </Link>

        <nav aria-label="Sections" className="relative hidden items-center lg:flex">
          <SlidingThumb watch={active} className="rounded-[12px]" />
          {TOP_TABS.map((tab) => {
            const on = tab.id === active;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                data-on={on ? "" : undefined}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "group relative inline-flex h-10 items-center gap-2 rounded-[12px] px-3 text-[14.5px] whitespace-nowrap transition-colors duration-200 xl:px-3.5",
                  on ? "text-ink" : "text-soft hover:text-ink",
                )}
              >
                <Icon name={tab.icon} size={17} className="hidden transition-transform duration-500 ease-out group-hover:-translate-y-px xl:block" />
                <span className="cap">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 justify-self-end sm:gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search the docs"
            className="group hidden h-10 w-[176px] items-center gap-2.5 rounded-[12px] border-0 bg-fill px-3 text-left text-[14px] text-faint transition-colors duration-200 hover:bg-fill-2 hover:text-ink 2xl:flex"
          >
            <Icon name="search" size={17} />
            <span className="cap flex-1">Search</span>
            <span className="cap text-[12.5px]">{shortcut}</span>
          </button>
          <button type="button" onClick={onOpenSearch} aria-label="Search the docs" className="icon-btn 2xl:hidden">
            <Icon name="search" size={19} />
          </button>
          <ThemeToggle />
          <a href="https://app.eigna.ai" target="_blank" rel="noopener" className="btn btn-sm btn-solid ml-1.5 hidden sm:inline-flex">
            <span className="cap">Open the app</span>
          </a>
          <button type="button" onClick={onOpenMenu} aria-label="Open the menu" aria-expanded={menuOpen} className="icon-btn lg:hidden">
            <Icon name="menu" size={20} />
          </button>
        </div>
      </div>
      <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-px bg-line transition-opacity duration-400", scrolled ? "opacity-100" : "opacity-0")} />
      <span aria-hidden="true" className="turn-light" data-on={pending ? "" : undefined} />
    </header>
  );
}
