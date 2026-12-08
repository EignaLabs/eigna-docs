import { useCallback, useEffect, useState } from "react";
import { normalizePathname, resolveTopTab } from "@/lib/routes";
import { applyTheme, readInitialTheme, type DocsTheme } from "@/lib/theme";
import { SearchPalette } from "@/components/layout/SearchPalette";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { ArchitecturePage } from "@/pages/ArchitecturePage";
import { PLATFORM_GUIDE_PATHS, PlatformGuidesPage } from "@/pages/PlatformGuidesPage";
import { ProtobufPage } from "@/pages/ProtobufPage";
import { RestApiPage } from "@/pages/RestApiPage";
import { SdksPage } from "@/pages/SdksPage";
import { SecurityPage } from "@/pages/SecurityPage";
import { WebSocketsPage } from "@/pages/WebSocketsPage";

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? normalizePathname(window.location.pathname) : "/",
  );
  const [theme, setTheme] = useState<DocsTheme>(() => readInitialTheme());
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeTab = resolveTopTab(pathname);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = useCallback((href: string) => {
    const [rawPath, hash] = href.split("#");
    const nextPath = normalizePathname(rawPath || "/");
    const targetUrl = hash ? `${nextPath}#${hash}` : nextPath;

    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState(null, "", targetUrl);
    }
    setPathname(nextPath);

    if (hash) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <TopNav
        activeTab={activeTab}
        theme={theme}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-[1440px] px-4 lg:px-6">
        <Sidebar
          activeTab={activeTab}
          pathname={pathname}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onNavigate={navigate}
        />

        <main className="min-w-0 flex-1 py-8 lg:py-10 lg:pl-10">
          <div className="mx-auto max-w-4xl">
            {activeTab === "architecture" && PLATFORM_GUIDE_PATHS.has(pathname) ? (
              <PlatformGuidesPage pathname={pathname} onNavigate={navigate} />
            ) : activeTab === "architecture" ? (
              <ArchitecturePage pathname={pathname} onNavigate={navigate} />
            ) : activeTab === "security" ? (
              <SecurityPage pathname={pathname} />
            ) : activeTab === "rest" ? (
              <RestApiPage pathname={pathname} onNavigate={navigate} />
            ) : activeTab === "websockets" ? (
              <WebSocketsPage pathname={pathname} onNavigate={navigate} />
            ) : activeTab === "protobuf" ? (
              <ProtobufPage pathname={pathname} onNavigate={navigate} />
            ) : (
              <SdksPage />
            )}
          </div>

          <footer className="mx-auto mt-16 flex max-w-4xl flex-col gap-3 border-t border-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <div>Eigna Labs · Public Developer Documentation (docs.eigna.ai)</div>
            <div className="flex flex-wrap items-center gap-4">
              <a href="/contracts/manifest.json" className="font-mono hover:text-ink">
                /contracts/manifest.json
              </a>
              <a href="https://eigna.ai" target="_blank" rel="noreferrer" className="hover:text-ink">
                eigna.ai
              </a>
              <a href="https://app.eigna.ai" target="_blank" rel="noreferrer" className="hover:text-ink">
                app.eigna.ai
              </a>
              <a href="https://bots.eigna.ai" target="_blank" rel="noreferrer" className="hover:text-ink">
                bots.eigna.ai
              </a>
              <a href="https://github.com/EignaLabs" target="_blank" rel="noreferrer" className="hover:text-ink">
                GitHub
              </a>
            </div>
          </footer>
        </main>
      </div>

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
