<!-- ADDED (harness): Catalogs › Combine catalogs. The page shows no provider for appUI; this is the
     Create a catalog provider line with appUI in place of shopUI. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue";
import { appUI } from "../combine";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: appUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
