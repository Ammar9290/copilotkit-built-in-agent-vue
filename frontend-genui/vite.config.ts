// ADDED: Vite scaffold config (the page starts from an existing Vite + Vue app and shows none).
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: { port: 5181, strictPort: true }, // CHANGED: harness port (doc: Vite's 5173), QA-RULES §4
});
