<!-- Standard catalog › What is this? (Vue tab), verbatim. The page gives the file no name. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI } from "@copilotkit/vue/v2/generative-ui";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: standardUI }">
    <slot />
  </CopilotKitProvider>
</template>
