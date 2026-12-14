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
    const titles: Record<string, string> = {
      "/": "Eigna Docs · AI of your own, Bots of your own",
      "/getting-started": "Getting started · Eigna Docs",
      "/architecture/overview": "System architecture · Eigna Docs",
      "/architecture/acp": "Bots and ACP · Eigna Docs",
      "/architecture/plugins-mcp": "Bots and MCP plugins · Eigna Docs",
      "/architecture/specialist-models": "Specialist models, Voice and Meeting Notes · Eigna Docs",
      "/architecture/cloud-bots": "Cloud Bots, Local Control and Sync · Eigna Docs",
      "/architecture/plans": "Plans and dedicated compute · Eigna Docs",
      "/security/post-quantum": "Post-quantum security (eigna://) · Eigna Docs",
      "/security/zero-knowledge-vault": "Zero-knowledge vaults · Eigna Docs",
      "/security/privacy-firewall": "Privacy firewall · Eigna Docs",
      "/security/safety-ablation": "Weight-space safety ablation · Eigna Docs",
      "/api-reference": "REST API reference · Eigna Docs",
      "/websockets": "WebSockets (/v1/ws) · Eigna Docs",
      "/protobuf": "Protobuf contracts · Eigna Docs",
      "/sdks": "Official SDKs · Eigna Docs",
    };
    document.title = titles[pathname] ?? "Eigna Docs · Bots, ACP, MCP, Security and API Reference";
  }, [pathname]);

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:text-canvas"
      >
        Skip to main content
      </a>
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

        <main id="main-content" className="min-w-0 flex-1 py-8 lg:py-10 lg:pl-10">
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
            <div className="grid gap-2">
              <div>© {new Date().getFullYear()} Eigna Labs, Inc. Developer documentation.</div>
              <nav aria-label="Legal" className="flex flex-wrap items-center gap-4">
                <a href="https://www.eigna.ai/legal/privacy" className="hover:text-ink">
                  Privacy
                </a>
                <a href="https://www.eigna.ai/legal/terms" className="hover:text-ink">
                  Terms
                </a>
                <a href="https://www.eigna.ai/legal/imprint" className="hover:text-ink">
                  Imprint
                </a>
              </nav>
            </div>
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
