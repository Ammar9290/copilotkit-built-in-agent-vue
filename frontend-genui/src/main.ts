import { createApp } from "vue";
import { GenerativeUIChart } from "@copilotkit/vue/v2/generative-ui/chart";
import { GenerativeUIMap } from "@copilotkit/vue/v2/generative-ui/map";
import App from "./App.vue";
import "@copilotkit/vue/styles.css";
import { SUBPAGES, parsePath } from "./subpages/harness"; // ADDED (harness): the sub-pages
import SubpageRoot from "./subpages/SubpageRoot.vue"; // ADDED (harness)

// ADDED (harness, 2026-12-08): a Components and surfaces sub-page path mounts that sub-page instead
// (src/subpages/harness.ts); "/" mounts the page's App.vue exactly as before.
const [sub, variantId] = parsePath(window.location.pathname);
const page = SUBPAGES.find((p) => p.id === sub);
if (page) {
  const variant = page.variants.find((v) => v.id === variantId) ?? page.variants[0];
  createApp(SubpageRoot, { page, variant }).use(GenerativeUIChart).use(GenerativeUIMap).mount("#app");
} else

createApp(App).use(GenerativeUIChart).use(GenerativeUIMap).mount("#app");
