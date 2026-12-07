<script setup lang="ts">
/**
 * Render agent state in your app: the doc's App.vue layout (Canvas beside
 * CopilotChat, default agent). CHANGED: CopilotKitProvider and runtime-url
 * come from the harness App.vue / DemoFrame, as on every route.
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import Canvas from "@/demos/rendering-in-app/Canvas.vue";
</script>

<template>
  <DemoFrame parent-path="/shared-state/rendering-in-app" subtitle="useAgent · agent.state rendered in the main view">
    <div class="app-shell grid h-full grid-cols-1 md:grid-cols-[22rem_1fr]">
      <div class="min-h-0 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800" data-testid="canvas"><Canvas /></div>
      <div class="min-h-0"><CopilotChat /></div>
    </div>
  </DemoFrame>
</template>
