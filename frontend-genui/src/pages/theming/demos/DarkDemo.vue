<!-- ADDED (harness): Colors for each mode. The `theme` value is the page's, verbatim; the provider line
     around it is the page's What is this? provider. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI, type GenerativeUITheme } from "@copilotkit/vue/v2/generative-ui";
import ChatFill from "../../../subpages/ChatFill.vue";
import DarkToggle from "../DarkToggle.vue";

const generativeUI = {
  ui: standardUI,
theme: {
  "--a2ui-color-accent": "#d97706",
  dark: {
    "--a2ui-color-panel": "#1f2937",
    "--a2ui-color-surface": "#111827",
  },
},
} satisfies { ui: typeof standardUI; theme: GenerativeUITheme };
</script>

<template>
  <DarkToggle>
    <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="generativeUI">
      <ChatFill />
    </CopilotKitProvider>
  </DarkToggle>
</template>
