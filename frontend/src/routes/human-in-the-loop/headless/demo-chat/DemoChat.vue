<script setup lang="ts">
/**
 * Headless Interrupts. The page has no code at all (FINDINGS.md #9): it says to render the pending
 * request anywhere in the Vue tree and points to useInterrupt with renderInChat. ADDED: the only
 * headless API the docs give, the useInterrupt page's ApprovalPanel (useInterrupt({ renderInChat:
 * false })), rendered in a side panel outside the chat, on the `default` BuiltInAgent.
 * CHANGED: CopilotKitProvider and runtime-url come from the harness App.vue, as on every route.
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import ApprovalPanel from "@/demos/interrupts/ApprovalPanel.vue";
</script>

<template>
  <DemoFrame parent-path="/human-in-the-loop/headless" subtitle="interrupt resolved outside the chat · agent default">
    <div class="grid h-full grid-cols-1 md:grid-cols-[1fr_20rem]">
      <div class="min-h-0"><CopilotChat /></div>
      <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 text-sm dark:border-slate-800">
        <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Pending request</p>
        <!-- HARNESS: wrapper only, so the recorder can find the panel. -->
        <div data-testid="headless-interrupt"><ApprovalPanel /></div>
      </aside>
    </div>
  </DemoFrame>
</template>
