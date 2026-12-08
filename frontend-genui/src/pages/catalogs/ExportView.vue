<!--
  Catalogs › Export the catalog for other A2UI tools (Vue tab), Positional parameter order and Who may
  call a function. The page writes the export to disk with `fs.writeFileSync` from the same module as the
  catalog, which a browser app cannot run; this view shows the same JSON instead (harness change, as in
  the React and Angular harnesses). The calls themselves are as published.
-->
<script setup lang="ts">
import { computed, ref } from "vue";
import { z } from "zod";
import { createGenerativeUI } from "@copilotkit/vue/v2/generative-ui";
import { Panel } from "../../subpages/stand-ins"; // ADDED: stand-in, never defined on the page
import { appUI } from "./combine";

// Catalogs › Export the catalog for other A2UI tools (Vue tab):
import { exportA2UICatalog } from "@copilotkit/vue/v2/generative-ui";

// Catalogs › Positional parameter order, verbatim (`Panel` is a stand-in).
const ui = createGenerativeUI({
  id: "acme/panel@1",
  components: {
    Panel: {
      component: Panel,
      props: z.object({ title: z.string(), color: z.string().optional() }),
      slots: { children: "multiple" },
      parameterOrder: ["title", "children"],
    },
  },
});

// Catalogs › Who may call a function. The page publishes only the `functions: { … }` block; the
// catalog around it is harness code.
const functionsUI = createGenerativeUI({ // ADDED: harness catalog around the functions block
  id: "harness/functions@1",
functions: {
  addToCart: { parameters: z.object({ productId: z.string() }), allowedCallers: "rendererOrAgent", returnType: "object" },
  track: { parameters: z.object({ event: z.string() }), returnType: "void" },
  reload: { parameters: z.object({}), allowedCallers: "agentOnly" },
},
  components: {},
});

const which = ref<"app" | "panel" | "functions">("app");
const json = computed(() => {
  const catalog = exportA2UICatalog(appUI, { title: "Acme app" });
  // fs.writeFileSync("acme-catalog.json", JSON.stringify(catalog, null, 2)); // CHANGED: no fs in a browser; shown below instead
  const picked = which.value === "app" ? catalog : which.value === "panel" ? exportA2UICatalog(ui) : exportA2UICatalog(functionsUI);
  return JSON.stringify(picked, null, 2);
});
</script>

<template>
  <div style="display: flex; flex-direction: column; height: 100%">
    <div class="harness-buttons">
      <button type="button" :class="{ active: which === 'app' }" @click="which = 'app'">appUI (Combine catalogs)</button>
      <button type="button" :class="{ active: which === 'panel' }" @click="which = 'panel'">Panel with parameterOrder</button>
      <button type="button" :class="{ active: which === 'functions' }" @click="which = 'functions'">functions with allowedCallers</button>
    </div>
    <pre data-testid="catalog-export" class="harness-fill harness-pre">{{ json }}</pre>
  </div>
</template>
