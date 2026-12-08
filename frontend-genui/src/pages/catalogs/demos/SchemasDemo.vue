<!-- ADDED (harness): Catalogs › Pick a schema library: the zod and the Valibot component in one catalog. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue";
import { schemaLibrariesUI } from "../schema-libraries";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: schemaLibrariesUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
