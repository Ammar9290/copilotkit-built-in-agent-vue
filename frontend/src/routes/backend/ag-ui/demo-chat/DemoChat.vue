<script setup lang="ts">
/**
 * Connect AG-UI agents: a chat and the subscriber tally for the same agent.
 *  - `default`: a BuiltInAgent on the runtime.
 *  - `my_agent`: the doc's `new HttpAgent({ url: "http://localhost:8000/" })`
 *    registered on the runtime ("How agents slot into the runtime").
 *  - `server-tools`: a server tool, so the tool-call callbacks fire.
 */
import { ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import EventLog from "@/components/EventLog.vue";

const agentId = ref("default");
</script>

<template>
  <DemoFrame parent-path="/backend/ag-ui" :subtitle="`agent.subscribe · agent ${agentId}`">
    <div class="grid h-full grid-cols-1 md:grid-cols-[1fr_26rem]">
      <div class="flex min-h-0 flex-col">
        <div class="shrink-0 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
          <AgentPicker
            v-model="agentId"
            :options="[
              { id: 'default', label: 'default (BuiltInAgent)' },
              { id: 'my_agent', label: 'my_agent (HttpAgent → :8481)' },
              { id: 'server-tools', label: 'server-tools (tool events)' },
            ]"
          />
        </div>
        <div class="min-h-0 flex-1"><CopilotChat :key="agentId" :agent-id="agentId" /></div>
      </div>
      <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800">
        <EventLog :key="agentId" :agent-id="agentId" />
      </aside>
    </div>
  </DemoFrame>
</template>
