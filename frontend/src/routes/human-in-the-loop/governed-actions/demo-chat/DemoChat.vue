<script setup lang="ts">
/**
 * Governed Action Approval UI: the doc's Provider setup (GovernedActionApproval,
 * GovernedActionTool, CopilotChat, default agent). CHANGED: CopilotKitProvider
 * and runtime-url come from the harness App.vue / DemoFrame, as on every route.
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import GovernedActionApproval from "@/demos/governed-actions/GovernedActionApproval.vue";
import GovernedActionTool from "@/demos/governed-actions/GovernedActionTool.vue";
</script>

<template>
  <DemoFrame parent-path="/human-in-the-loop/governed-actions" subtitle="useInterrupt + useHumanInTheLoop(approve_governed_action) · agent default">
    <div class="flex h-full flex-col">
      <div class="border-b border-slate-200 px-4 py-2 text-sm text-slate-500 dark:border-slate-800">
        <GovernedActionApproval />
        <GovernedActionTool />
      </div>
      <div class="min-h-0 flex-1"><CopilotChat /></div>
    </div>
  </DemoFrame>
</template>
