<script setup lang="ts">
/** Agent Read-Only Context: the doc's App.vue, WorkspaceContext above CopilotChat. */
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import WorkspaceContext from "@/demos/readonly/WorkspaceContext.vue";
</script>

<template>
  <DemoFrame parent-path="/shared-state/agent-readonly" subtitle="useAgentContext · agent default">
    <div class="flex h-full flex-col">
      <div class="border-b border-slate-200 px-4 py-2 text-sm dark:border-slate-800" data-testid="workspace-context">
        <WorkspaceContext />
      </div>
      <div class="min-h-0 flex-1"><CopilotChat /></div>
    </div>
  </DemoFrame>
</template>
