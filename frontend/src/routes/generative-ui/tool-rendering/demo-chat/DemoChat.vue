<script setup lang="ts">
/**
 * Tool Call Rendering: the three frontend patterns, one tab each, against a
 * backend of your choice:
 *  - "Doc backend": `tool-rendering`, the doc's TanStack `weather` tool.
 *  - "Harness backend": `tool-rendering-harness`, a defineTool
 *    `get_weather` + `get_air_quality`, so the renderers can be exercised.
 * Only the active tab is mounted, so only its renderers are registered.
 */
import { ref } from "vue";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import DefaultRendering from "@/demos/tool-rendering/DefaultRendering.vue";
import CatchAllRendering from "@/demos/tool-rendering/CatchAllRendering.vue";
import PerToolRendering from "@/demos/tool-rendering/PerToolRendering.vue";

const agentId = ref("tool-rendering");
const tab = ref("Default (zero-config)");
</script>

<template>
  <DemoFrame parent-path="/generative-ui/tool-rendering" :subtitle="`agent ${agentId}`">
    <div class="flex h-full flex-col">
      <div class="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        <span class="text-slate-500">Backend:</span>
        <AgentPicker
          v-model="agentId"
          :options="[
            { id: 'tool-rendering', label: 'Doc backend (TanStack weather)' },
            { id: 'tool-rendering-harness', label: 'Harness backend (defineTool get_weather)' },
          ]"
        />
      </div>
      <div class="min-h-0 flex-1">
        <DemoTabs v-model="tab" :tabs="['Default (zero-config)', 'Custom catch-all', 'Per-tool renderer']">
          <DefaultRendering v-if="tab === 'Default (zero-config)'" :key="`d-${agentId}`" :agent-id="agentId" />
          <CatchAllRendering v-else-if="tab === 'Custom catch-all'" :key="`c-${agentId}`" :agent-id="agentId" />
          <PerToolRendering v-else :key="`p-${agentId}`" :agent-id="agentId" />
        </DemoTabs>
      </div>
    </div>
  </DemoFrame>
</template>
