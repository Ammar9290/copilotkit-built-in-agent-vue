// ADDED: Vite scaffold config (the page starts from an existing Vite + Vue app and shows none).
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5181, strictPort: true, // CHANGED: harness port (doc: Vite's 5173), QA-RULES §4
    // HARNESS (2026-12-08): the Components and surfaces sub-pages (src/subpages/) write
    // runtime-url="/api/copilotkit" as published; forward it (and /api/copilotkit-genui-transports) to
    // this repo's runtime, backend/server.ts :8480. The main page (src/App.vue) is unaffected.
    proxy: { "/api/copilotkit": "http://localhost:8480" },
  },
});
