import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "@/App";
import { rememberFirstScreen } from "@/lib/reveal";
import { RouterProvider } from "@/lib/router";
import "@/index.css";

const root = document.getElementById("root");
if (root) {
  const app = (
    <StrictMode>
      <RouterProvider initial={window.location.pathname}>
        <App />
      </RouterProvider>
    </StrictMode>
  );
  // Every page is prerendered. An address that is not a page gets the 404 page from the host, so it starts fresh.
  if (root.dataset.path === window.location.pathname.replace(/(.)\/+$/, "$1")) {
    rememberFirstScreen();
    hydrateRoot(root, app);
  } else createRoot(root).render(app);
}
