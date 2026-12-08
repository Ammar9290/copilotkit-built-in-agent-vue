<!-- ADDED (harness): The map. The `theme` value is the page's, verbatim (its URLs are placeholders,
     tiles.example.com, and will not load); the provider line around it is the page's. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI, type GenerativeUITheme } from "@copilotkit/vue/v2/generative-ui";
import ChatFill from "../../../subpages/ChatFill.vue";
import DarkToggle from "../DarkToggle.vue";

const generativeUI = {
  ui: standardUI,
theme: {
  mapStyle: "https://tiles.example.com/light.json",
  dark: { mapStyle: "https://tiles.example.com/dark.json" },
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
