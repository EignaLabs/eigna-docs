import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Assistant } from "@/components/assistant/Assistant";
import { AssistantContext } from "@/components/assistant/context";
import { BackToTop } from "@/components/layout/BackToTop";
import { Footer } from "@/components/layout/Footer";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { PageBar } from "@/components/layout/PageBar";
import { PageNav } from "@/components/layout/PageNav";
import { focusInlineSearch, SearchContext } from "@/components/layout/search-context";
import { SearchPalette } from "@/components/layout/SearchPalette";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toc } from "@/components/layout/Toc";
import { TopNav } from "@/components/layout/TopNav";
import { useReveals } from "@/lib/reveal";
import { useRoute } from "@/lib/router";
import { documentTitle, findPage, pageMeta, resolveTopTab } from "@/lib/routes";
import { watchDeviceTheme } from "@/lib/theme";
import type { TopTabId } from "@/lib/types";
import { cn } from "@/lib/utils";

const HomePage = lazy(() => import("@/pages/HomePage").then((m) => ({ default: m.HomePage })));
const CliPage = lazy(() => import("@/pages/CliPage").then((m) => ({ default: m.CliPage })));
const ArchitecturePage = lazy(() => import("@/pages/ArchitecturePage").then((m) => ({ default: m.ArchitecturePage })));
const PlatformGuidesPage = lazy(() => import("@/pages/PlatformGuidesPage").then((m) => ({ default: m.PlatformGuidesPage })));
const SecurityPage = lazy(() => import("@/pages/SecurityPage").then((m) => ({ default: m.SecurityPage })));
const RestApiPage = lazy(() => import("@/pages/RestApiPage").then((m) => ({ default: m.RestApiPage })));
const WebSocketsPage = lazy(() => import("@/pages/WebSocketsPage").then((m) => ({ default: m.WebSocketsPage })));
const ProtobufPage = lazy(() => import("@/pages/ProtobufPage").then((m) => ({ default: m.ProtobufPage })));
const SdksPage = lazy(() => import("@/pages/SdksPage").then((m) => ({ default: m.SdksPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

/** The content of a page, without the shell around it. The index generator renders exactly this. */
export function Page({ pathname }: { pathname: string }) {
  if (!findPage(pathname)) return <NotFoundPage />;
  if (pathname === "/") return <HomePage />;
  switch (resolveTopTab(pathname)) {
    case "security":
      return <SecurityPage pathname={pathname} />;
    case "rest":
      return <RestApiPage pathname={pathname} />;
    case "websockets":
      return <WebSocketsPage pathname={pathname} />;
    case "protobuf":
      return <ProtobufPage pathname={pathname} />;
    case "sdks":
      return <SdksPage />;
    default:
      if (pathname === "/cli") return <CliPage />;
      return pathname.startsWith("/architecture/") && !PLATFORM_GUIDES.has(pathname) ? <ArchitecturePage pathname={pathname} /> : <PlatformGuidesPage pathname={pathname} />;
  }
}

const PLATFORM_GUIDES = new Set(["/architecture/specialist-models", "/architecture/cloud-bots", "/architecture/plans"]);

/** A page inside a section: its pages on the left, the text, its outline on the right. */
function SectionLayout({ tab, pathname, onAsk, onOpenMenu }: { tab: TopTabId; pathname: string; onAsk: () => void; onOpenMenu: () => void }) {
  // Endpoints and channels put their example where other pages have the outline.
  const reference = /^\/(api-reference\/op|websockets)\/./.test(pathname);
  return (
    <>
      <PageBar key={pathname} onOpenMenu={onOpenMenu} />
      <div
        className={cn(
          "shell grid grid-cols-[minmax(0,1fr)] gap-x-[clamp(36px,4.2vw,76px)] lg:grid-cols-[244px_minmax(0,1fr)] 2xl:grid-cols-[256px_minmax(0,1fr)]",
          !reference && "xl:grid-cols-[244px_minmax(0,1fr)_196px] 2xl:grid-cols-[256px_minmax(0,1fr)_208px]",
        )}
      >
        <Sidebar tab={tab} />
        <div className="min-w-0 pt-10 pb-[var(--chapter)] lg:pt-12">
          <div key={pathname} id="page-body" className={cn("page-in", !reference && "mx-auto max-w-[860px]")}>
            <Page pathname={pathname} />
          </div>
          <div className={cn(!reference && "mx-auto max-w-[860px]")}>
            <PageNav />
          </div>
        </div>
        {reference ? null : <Toc key={pathname} onAsk={onAsk} />}
      </div>
    </>
  );
}

export function App() {
  const { pathname } = useRoute();
  const tab = resolveTopTab(pathname);
  const known = findPage(pathname) !== null;
  const [searching, setSearching] = useState(false);
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState<{ open: boolean; question?: string; n: number }>({ open: false, n: 0 });

  useEffect(watchDeviceTheme, []);
  useReveals(pathname);

  useEffect(() => {
    document.title = documentTitle(pathname);
    document.querySelector('meta[name="description"]')?.setAttribute("content", pageMeta(pathname).description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://docs.eigna.ai${pathname === "/" ? "/" : pathname}`);
    const robots = document.querySelector('meta[name="robots"]');
    robots?.setAttribute("content", known ? "index, follow" : "noindex");
  }, [pathname, known]);

  const openSearch = useCallback(() => {
    setMenu(false);
    setSearching(true);
  }, []);
  const closeSearch = useCallback(() => setSearching(false), []);
  const openMenu = useCallback(() => setMenu(true), []);
  const closeMenu = useCallback(() => setMenu(false), []);

  const assistant = useMemo(
    () => ({
      isOpen: chat.open,
      open: (question?: string) => setChat((c) => ({ open: true, question, n: c.n + 1 })),
      close: () => setChat((c) => ({ ...c, open: false, question: undefined })),
    }),
    [chat.open],
  );
  const ask = useCallback(() => assistant.open(), [assistant]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setSearching((v) => (v ? false : !focusInlineSearch()));
      } else if ((event.metaKey || event.ctrlKey) && key === "i" && !event.shiftKey && !typing) {
        event.preventDefault();
        ask();
      } else if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        if (!focusInlineSearch()) openSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ask, openSearch]);

  return (
    <SearchContext.Provider value={openSearch}>
      <AssistantContext.Provider value={assistant}>
        <a
          href="#main-content"
          className="btn btn-sm btn-solid fixed top-4 left-4 z-[70] -translate-y-[200%] transition-transform duration-400 ease-out focus:translate-y-0"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main-content")?.focus();
          }}
        >
          Skip to the text
        </a>
        <TopNav onOpenSearch={openSearch} onOpenMenu={openMenu} menuOpen={menu} />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<div className="min-h-dvh" />}>
            {tab && known ? (
              <SectionLayout tab={tab} pathname={pathname} onAsk={ask} onOpenMenu={openMenu} />
            ) : (
              <div key={pathname} id="page-body" className="page-in">
                <Page pathname={pathname} />
              </div>
            )}
          </Suspense>
        </main>
        <Footer className={tab && known ? "pt-6" : "pt-[clamp(96px,10vw,168px)]"} />
        <MobileMenu open={menu} onClose={closeMenu} />
        <SearchPalette open={searching} onClose={closeSearch} />
        <div className="dock" data-index="skip">
          <BackToTop hidden={chat.open} />
          <Assistant open={chat.open} question={chat.question} askedAt={chat.n} onOpen={ask} onClose={assistant.close} />
        </div>
      </AssistantContext.Provider>
    </SearchContext.Provider>
  );
}
