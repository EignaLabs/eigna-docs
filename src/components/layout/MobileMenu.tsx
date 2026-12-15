import { useEffect, useRef, useState } from "react";
import { DocsBrand } from "@/components/brand/Brand";
import { Icon } from "@/components/icons/Icon";
import { SectionNav } from "@/components/layout/Sidebar";
import { ThemeSegment } from "@/components/layout/ThemeSwitch";
import { Link, useRoute } from "@/lib/router";
import { resolveTopTab, TOP_TABS } from "@/lib/routes";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The whole site on a phone: six sections, each folding open into its pages. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { pathname } = useRoute();
  const active = resolveTopTab(pathname);
  const [section, setSection] = useState<TopTabId | null>(active);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setSection(resolveTopTab(window.location.pathname));
      el.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && el.open) el.close();
    if (!open) document.documentElement.style.overflow = "";
  }, [open]);

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Menu" className="menu-sheet m-0 h-dvh max-h-none w-full max-w-none border-0 bg-canvas p-0 text-ink lg:hidden">
      <div className="flex h-full flex-col">
        <div className="shell flex h-[var(--header)] shrink-0 items-center justify-between">
          <Link href="/" onClick={onClose} aria-label="Eigna Docs, start page" className="inline-flex min-h-11 items-center">
            <DocsBrand />
          </Link>
          <button type="button" onClick={onClose} aria-label="Close the menu" className="icon-btn">
            <Icon name="close" size={20} />
          </button>
        </div>
        <nav aria-label="All pages" className="shell flex-1 overflow-y-auto overscroll-contain pt-3 pb-8">
          {TOP_TABS.map((tab, i) => {
            const on = section === tab.id;
            return (
              <div key={tab.id} className="menu-row border-b border-line" style={{ ["--i" as string]: i }}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setSection(on ? null : tab.id)}
                  className="flex min-h-[68px] w-full items-center gap-4 border-0 bg-transparent p-0 text-left"
                >
                  <Icon name={tab.icon} size={22} className={cn("transition-colors duration-300", on ? "text-ink" : "text-faint")} />
                  <span className="cap flex-1 text-[22px] leading-tight font-light tracking-[-0.02em]">{tab.label}</span>
                  <Icon name="chevron-down" size={20} className={cn("text-faint transition-transform duration-500 ease-out", on && "rotate-180")} />
                </button>
                <div className="fold" data-open={on ? "" : undefined}>
                  <div className="-mx-3">
                    <div className="pt-1 pb-6">{on || tab.id === active ? <SectionNav tab={tab.id} onPick={onClose} /> : null}</div>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="menu-row mt-8 flex flex-wrap items-center justify-between gap-4" style={{ ["--i" as string]: TOP_TABS.length }}>
            <ThemeSegment />
            <a href="https://app.eigna.ai" target="_blank" rel="noopener" className="btn btn-sm btn-solid">
              <span className="cap">Open the app</span>
            </a>
          </div>
          <div className="menu-row mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px] text-soft" style={{ ["--i" as string]: TOP_TABS.length + 1 }}>
            <a href="https://www.eigna.ai" target="_blank" rel="noopener">eigna.ai</a>
            <a href="https://bots.eigna.ai" target="_blank" rel="noopener">Eigna Bots</a>
            <a href="https://github.com/EignaLabs" target="_blank" rel="noopener">GitHub</a>
          </div>
        </nav>
      </div>
    </dialog>
  );
}
