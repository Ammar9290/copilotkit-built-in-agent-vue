<script setup lang="ts">
// The quickstart's src/App.vue (https://docs.copilotkit.ai/vue/built-in-agent).
// Only change: the doc hardcodes runtime-url="http://localhost:8200/api/copilotkit";
// here it comes from VITE_RUNTIME_URL so the runtime port can move.
import { CopilotKitProvider, CopilotChat } from "@copilotkit/vue/v2";
import { RUNTIME_URL } from "@/config";
</script>

<template>
  <CopilotKitProvider
    :runtime-url="RUNTIME_URL"
  >
    <div style="height: 100vh">
      <CopilotChat />
    </div>
  </CopilotKitProvider>
</template>
