import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(process.cwd(), "src"),
    },
  },
  build: {
    target: "es2022",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          "rest-data": ["./src/generated/rest-reference.json"],
          "realtime-data": ["./src/generated/realtime-reference.json"],
          "proto-data": ["./src/generated/proto-reference.json"],
        },
      },
    },
  },
});
