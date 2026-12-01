<script setup lang="ts">
/**
 * Shared State: the doc's App.vue, SharedWorkspace above
 * <CopilotChat agent-id="workspace" />, laid out side by side, plus the
 * seeding step (translated from the page's React sample).
 */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import SharedWorkspace from "@/demos/shared-state/SharedWorkspace.vue";
import SeedState from "@/demos/shared-state/SeedState.vue";
</script>

<template>
  <DemoFrame parent-path="/shared-state" subtitle="useAgent state + setState · agent workspace">
    <SeedState />
    <div class="grid h-full grid-cols-1 md:grid-cols-[22rem_1fr]">
      <aside class="workspace min-h-0 overflow-y-auto border-r border-slate-200 p-4 text-sm dark:border-slate-800" data-testid="shared-workspace">
        <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">SharedWorkspace</p>
        <SharedWorkspace />
      </aside>
      <div class="min-h-0"><CopilotChat agent-id="workspace" /></div>
    </div>
  </DemoFrame>
</template>

<style scoped>
.workspace :deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
}
.workspace :deep(button) {
  margin: 0.75rem 0;
  border-radius: 0.5rem;
  border: 1px solid #cbd5e1;
  padding: 0.25rem 0.75rem;
}
.workspace :deep(pre) {
  white-space: pre-wrap;
  font-size: 0.75rem;
  color: #64748b;
}
</style>
