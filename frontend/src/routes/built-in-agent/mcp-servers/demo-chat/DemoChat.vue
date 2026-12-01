<script setup lang="ts">
/**
 * MCP Servers: chat with the three MCP agents. The side panel polls the
 * local MCP servers' call log and the cached-client counters, so you can see
 * which server each tool call reached.
 */
import { ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import ShowToolCalls from "@/components/ShowToolCalls.vue";
import HarnessProbe from "@/components/HarnessProbe.vue";

const agentId = ref("mcp-servers");
</script>

<template>
  <DemoFrame parent-path="/built-in-agent/mcp-servers" :subtitle="`agent ${agentId}`">
    <ShowToolCalls />
    <div class="grid h-full grid-cols-1 md:grid-cols-[1fr_20rem]">
      <div class="flex min-h-0 flex-col">
        <div class="shrink-0 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
          <AgentPicker
            v-model="agentId"
            :options="[
              { id: 'mcp-servers', label: 'mcpServers: staging + production + own getUser' },
              { id: 'mcp-clients', label: 'mcpClients: cached provider' },
              { id: 'mcp-unreachable', label: 'one server offline' },
            ]"
          />
        </div>
        <div class="min-h-0 flex-1"><CopilotChat :key="agentId" :agent-id="agentId" /></div>
      </div>
      <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800">
        <HarnessProbe path="mcp" title="Local MCP servers: calls received" />
      </aside>
    </div>
  </DemoFrame>
</template>
