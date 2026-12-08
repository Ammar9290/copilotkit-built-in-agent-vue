<!--
  Adopt from A2UI › Before and after (Vue tab), "After": the provider line, verbatim; the closing tag and
  chat are harness. "Before" is quoted only (the old a2ui option):
    <CopilotKitProvider runtime-url="/api/copilotkit" :a2ui="{ catalog: vueBasicCatalog }">
-->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../subpages/ChatFill.vue"; // ADDED (harness)
import { appUI } from "./app-ui"; // ADDED
</script>

<template>
<CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: appUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
