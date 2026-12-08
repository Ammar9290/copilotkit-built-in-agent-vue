<script setup lang="ts">
// ADDED (harness): page content on the left, the chat on the right (pages whose UI goes outside the chat).
import { CopilotChat } from "@copilotkit/vue/v2";
</script>

<template>
  <div class="harness-split" style="height: 100%">
    <div class="harness-page"><slot /></div>
    <div class="harness-chat"><CopilotChat /></div>
  </div>
</template>
