<script setup lang="ts">
/**
 * Pausing the Agent for Input: the page's Approve / Cancel example (ApprovalPanel.vue, verbatim)
 * and its Multi-interrupt template (MultiInterrupt.vue) beside CopilotChat, on the `default`
 * BuiltInAgent. CHANGED: CopilotKitProvider and runtime-url come from the harness App.vue, as on
 * every route. The page itself says interrupts are unavailable on the Built-in Agent
 * (FINDINGS.md #8): the panels render only if the run ends with an interrupt.
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import ApprovalPanel from "@/demos/interrupts/ApprovalPanel.vue";
import MultiInterrupt from "@/demos/interrupts/MultiInterrupt.vue";
</script>

<template>
  <DemoFrame parent-path="/human-in-the-loop/useInterrupt" subtitle="useInterrupt({ renderInChat: false }) · agent default">
    <div class="flex h-full flex-col">
      <div class="space-y-2 border-b border-slate-200 px-4 py-2 text-sm text-slate-600 dark:border-slate-800">
        <!-- HARNESS: wrappers only, so the recorder can find each panel. -->
        <div data-testid="approval-panel"><ApprovalPanel /></div>
        <div data-testid="multi-interrupt"><MultiInterrupt /></div>
      </div>
      <div class="min-h-0 flex-1"><CopilotChat /></div>
    </div>
  </DemoFrame>
</template>
