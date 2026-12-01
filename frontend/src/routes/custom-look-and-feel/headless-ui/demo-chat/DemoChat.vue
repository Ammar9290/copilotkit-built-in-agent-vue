<script setup lang="ts">
/**
 * Headless UI, rendered the way the doc says: below the runtime provider
 * (the app root) and a CopilotChatConfigurationProvider for `my-agent`.
 *  - Minimal: HeadlessChat alone, text only.
 *  - Complete: RenderedMessages, which has no composer of its own, next to
 *    HeadlessChat, which sends the messages. Both read the same agent.
 * The doc components are unstyled; the wrappers below only add spacing.
 */
import { ref } from "vue";
import { CopilotChatConfigurationProvider } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import HeadlessChat from "@/demos/headless/HeadlessChat.vue";
import RenderedMessages from "@/demos/headless/RenderedMessages.vue";

const tab = ref("Minimal example");
</script>

<template>
  <DemoFrame parent-path="/custom-look-and-feel/headless-ui" subtitle="useAgent + useCopilotKit · agent my-agent">
    <CopilotChatConfigurationProvider agent-id="my-agent">
      <DemoTabs v-model="tab" :tabs="['Minimal example', 'Complete example']">
        <div v-if="tab === 'Minimal example'" class="headless h-full overflow-y-auto p-6" data-testid="headless-minimal">
          <HeadlessChat />
        </div>
        <div v-else class="grid h-full grid-cols-1 md:grid-cols-2">
          <div class="min-h-0 overflow-y-auto border-r border-slate-200 p-4 dark:border-slate-800" data-testid="headless-complete">
            <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">RenderedMessages</p>
            <RenderedMessages />
          </div>
          <div class="headless min-h-0 overflow-y-auto p-4">
            <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">HeadlessChat (sends)</p>
            <HeadlessChat />
          </div>
        </div>
      </DemoTabs>
    </CopilotChatConfigurationProvider>
  </DemoFrame>
</template>

<style scoped>
.headless :deep(article) {
  margin: 0.25rem 0;
  border-radius: 0.5rem;
  background: rgb(148 163 184 / 0.15);
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  white-space: pre-wrap;
}
.headless :deep(article[data-role="user"]) {
  background: rgb(99 102 241 / 0.15);
}
.headless :deep(form) {
  margin-top: 0.75rem;
  display: flex;
  gap: 0.5rem;
}
.headless :deep(input) {
  flex: 1;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: transparent;
}
.headless :deep(button) {
  border-radius: 0.5rem;
  background: #4f46e5;
  color: white;
  padding: 0.5rem 1rem;
}
.headless :deep(button:disabled) {
  opacity: 0.5;
}
</style>
