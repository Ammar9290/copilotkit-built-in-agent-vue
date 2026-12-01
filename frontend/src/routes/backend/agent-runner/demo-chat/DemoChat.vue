<script setup lang="ts">
/**
 * AgentRunner and persistence:
 *  - Checks: busy-thread behaviour, stop, SqliteAgentRunner read routes.
 *  - SQLite chat: a chat against /api/copilotkit-sqlite. Restart the
 *    backend and reload: with SqliteAgentRunner the thread should replay.
 *  - MyRunner counters from the main runtime (GET /harness/runner).
 */
import { ref } from "vue";
import { CopilotChat, CopilotChatConfigurationProvider, CopilotKitProvider } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import HarnessProbe from "@/components/HarnessProbe.vue";
import RunnerProbe from "@/demos/runtime/RunnerProbe.vue";
import { RUNTIME_SQLITE_URL } from "@/lib/harness";

const tab = ref("Runner checks");

// A stable thread id for the SQLite chat, kept across reloads, so a backend
// restart can show whether history survived.
const KEY = "cpk-vue.sqlite-thread";
let sqliteThread: string = crypto.randomUUID();
try {
  sqliteThread = localStorage.getItem(KEY) ?? sqliteThread;
  localStorage.setItem(KEY, sqliteThread);
} catch {
  /* storage unavailable: a fresh thread per load */
}
</script>

<template>
  <DemoFrame parent-path="/backend/agent-runner" subtitle="MyRunner · supersede · SqliteAgentRunner">
    <DemoTabs v-model="tab" :tabs="['Runner checks', 'SQLite chat']">
      <div v-if="tab === 'Runner checks'" class="grid h-full grid-cols-1 md:grid-cols-[1fr_18rem]">
        <div class="min-h-0 overflow-y-auto p-4"><RunnerProbe /></div>
        <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800">
          <HarnessProbe path="runner" title="MyRunner calls (main runtime)" />
        </aside>
      </div>
      <CopilotKitProvider v-else :runtime-url="RUNTIME_SQLITE_URL">
        <CopilotChatConfigurationProvider :thread-id="sqliteThread">
          <div class="flex h-full flex-col">
            <p class="shrink-0 px-4 py-1 text-xs text-slate-500" data-testid="sqlite-thread">thread {{ sqliteThread }} · /api/copilotkit-sqlite</p>
            <div class="min-h-0 flex-1"><CopilotChat /></div>
          </div>
        </CopilotChatConfigurationProvider>
      </CopilotKitProvider>
    </DemoTabs>
  </DemoFrame>
</template>
