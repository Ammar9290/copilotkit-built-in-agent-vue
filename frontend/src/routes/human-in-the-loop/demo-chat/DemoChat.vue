<script setup lang="ts">
/**
 * HITL Overview › Pattern 1: MeetingApproval mounted beneath the provider,
 * with a CopilotChat on the `default` agent. Pattern 2 (useInterrupt) is not
 * built: the page says interrupts are unavailable on the Built-in Agent.
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import MeetingApproval from "@/demos/hitl/MeetingApproval.vue";
</script>

<template>
  <DemoFrame parent-path="/human-in-the-loop" subtitle="useHumanInTheLoop(schedule_meeting) · agent default">
    <div class="flex h-full flex-col">
      <div class="border-b border-slate-200 px-4 py-2 text-sm text-slate-500 dark:border-slate-800"><MeetingApproval /></div>
      <div class="min-h-0 flex-1"><CopilotChat /></div>
    </div>
  </DemoFrame>
</template>
