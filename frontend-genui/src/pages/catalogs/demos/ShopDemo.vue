<!-- Catalogs › Create a catalog (Vue tab): the provider line, verbatim; the closing tag and chat are harness. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue"; // ADDED (harness)
import { shopUI } from "../shop-ui";
</script>

<template>
<CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: shopUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
