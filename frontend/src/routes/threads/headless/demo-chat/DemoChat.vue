<script setup lang="ts">
/**
 * Headless Threads › Switch between threads: ThreadSidebar and CopilotChat
 * inside one CopilotChatConfigurationProvider for `my-agent`, as in the
 * doc's App.vue. Requires an Intelligence-connected runtime (see notes).
 */
import { CopilotChat, CopilotChatConfigurationProvider } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import ThreadSidebar from "@/demos/threads/ThreadSidebar.vue";
</script>

<template>
  <DemoFrame parent-path="/threads/headless" subtitle="useThreads · agent my-agent">
    <CopilotChatConfigurationProvider agent-id="my-agent">
      <div class="flex" style="height: 100%">
        <aside class="thread-sidebar w-72 shrink-0 overflow-y-auto border-r border-slate-200 p-4 dark:border-slate-800" data-testid="thread-sidebar">
          <ThreadSidebar />
        </aside>
        <div class="min-w-0 flex-1"><CopilotChat /></div>
      </div>
    </CopilotChatConfigurationProvider>
  </DemoFrame>
</template>

<style scoped>
.thread-sidebar :deep(li) {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
}
.thread-sidebar :deep(button) {
  border-radius: 0.375rem;
  border: 1px solid #cbd5e1;
  padding: 0.125rem 0.5rem;
}
</style>
