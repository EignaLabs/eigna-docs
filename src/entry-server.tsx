import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { App, Page } from "@/App";
import { EveryTab } from "@/components/ui/code-block";
import { RouterProvider } from "@/lib/router";

export { documentTitle, PAGE_ORDER, pageMeta } from "@/lib/routes";
export { THEME_SCRIPT } from "@/lib/theme";

const toText = async (node: React.ReactNode) => new Response((await prerender(node)).prelude).text();

/** A whole page with its shell, as the browser will hydrate it. */
export const renderApp = (path: string) =>
  toText(
    <StrictMode>
      <RouterProvider initial={path}>
        <App />
      </RouterProvider>
    </StrictMode>,
  );

/** The content of a page alone, for the search index and the assistant. */
export const renderPage = (path: string) =>
  toText(
    <EveryTab.Provider value>
      <RouterProvider initial={path}>
        <Page pathname={path} />
      </RouterProvider>
    </EveryTab.Provider>,
  );
