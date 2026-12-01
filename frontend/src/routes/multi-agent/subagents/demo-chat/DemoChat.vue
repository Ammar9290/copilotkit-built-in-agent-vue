<script setup lang="ts">
/** Sub-agents: chat with the `subagents` supervisor, delegation log alongside. */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import ShowToolCalls from "@/components/ShowToolCalls.vue";
import DelegationLog from "@/demos/subagents/DelegationLog.vue";
</script>

<template>
  <DemoFrame parent-path="/multi-agent/subagents" subtitle="research → writing → critique · agent subagents">
    <ShowToolCalls />
    <div class="grid h-full grid-cols-1 md:grid-cols-[1fr_22rem]">
      <div class="min-h-0"><CopilotChat agent-id="subagents" /></div>
      <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800"><DelegationLog /></aside>
    </div>
  </DemoFrame>
</template>
