import { resolve } from "node:path";
import { Readable } from "node:stream";
import { pathToFileURL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { THEME_SCRIPT } from "./src/lib/theme";

/** Sets the colour mode before the first paint, in development and in every prerendered page. */
const themeScript = (): Plugin => ({
  name: "eigna-theme",
  transformIndexHtml: (html) => html.replace("<!--theme-->", `<script>${THEME_SCRIPT}</script>`),
});

/** Runs the server route of the assistant next to the development server, as the host does in production. */
const assistantRoute = (): Plugin => ({
  name: "eigna-assistant",
  configureServer(server) {
    server.middlewares.use("/api/assistant", async (req, res) => {
      const file = pathToFileURL(resolve(import.meta.dirname, "api/assistant.js")).href;
      const route = (await import(file)) as Record<string, (r: Request) => Promise<Response>>;
      const method = req.method ?? "GET";
      const handler = route[method];
      if (!handler) {
        res.statusCode = 405;
        res.end();
        return;
      }
      const init: RequestInit & { duplex?: "half" } = { method, headers: req.headers as Record<string, string> };
      if (method !== "GET") {
        init.body = Readable.toWeb(req) as ReadableStream;
        init.duplex = "half";
      }
      const response = await handler(new Request(`http://${req.headers.host}/api/assistant`, init));
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      if (response.body) Readable.fromWeb(response.body as never).pipe(res);
      else res.end();
    });
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), themeScript(), assistantRoute()],
  resolve: { alias: { "@": resolve(import.meta.dirname, "src") } },
  build: {
    target: "es2022",
    sourcemap: false,
    manifest: true,
    // The 3D code is loaded on its own, after the page. It is as small as three.js gets.
    chunkSizeWarningLimit: 900,
  },
});
