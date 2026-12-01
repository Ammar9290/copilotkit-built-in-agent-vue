<script setup lang="ts">
/**
 * Use any model router: one factory-mode agent per tab of every example on
 * the page (backend/agents/routers.ts). The forwardedProps agents get their
 * own provider with `properties`: the page ends that section with "Forward
 * those preferences from the frontend provider:" and then shows no code.
 */
import { computed, ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import ShowToolCalls from "@/components/ShowToolCalls.vue";
import OverrideProvider from "@/demos/model-selection/OverrideProvider.vue";
import RouterHelpers from "@/demos/routers/RouterHelpers.vue";

const GROUPS: { title: string; options: { id: string; label: string }[] }[] = [
  {
    title: "Quick Start",
    options: [
      { id: "router-aisdk", label: "AI SDK" },
      { id: "router-tanstack", label: "TanStack AI" },
      { id: "router-custom", label: "Custom" },
      { id: "router-async", label: "async factory" },
    ],
  },
  {
    title: "With Tools",
    options: [
      { id: "router-aisdk-tools", label: "AI SDK" },
      { id: "router-tanstack-tools", label: "TanStack AI" },
      { id: "router-custom-tools", label: "Custom" },
    ],
  },
  {
    title: "With Reasoning",
    options: [
      { id: "router-aisdk-reasoning", label: "AI SDK" },
      { id: "router-tanstack-reasoning", label: "TanStack AI" },
    ],
  },
  {
    title: "System Prompt, Context, State",
    options: [
      { id: "router-aisdk-context", label: "AI SDK" },
      { id: "router-tanstack-context", label: "TanStack AI" },
    ],
  },
  {
    title: "With forwardedProps",
    options: [
      { id: "router-aisdk-forwarded", label: "AI SDK" },
      { id: "router-tanstack-forwarded", label: "TanStack AI" },
    ],
  },
];

const agentId = ref("router-aisdk");
const forwarded = computed(() => agentId.value.endsWith("-forwarded"));
const props = ref({ model: "openai/gpt-6-luna", temperature: 0.2 });
</script>

<template>
  <DemoFrame parent-path="/backend/custom-agent" :subtitle="`factory mode · agent ${agentId}`">
    <ShowToolCalls />
    <div class="flex h-full flex-col">
      <div class="shrink-0 space-y-1 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        <div v-for="g in GROUPS" :key="g.title" class="flex flex-wrap items-center gap-2">
          <span class="w-44 text-slate-500">{{ g.title }}</span>
          <AgentPicker v-model="agentId" :testid="`picker-${g.title}`" :options="g.options" />
        </div>
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <RouterHelpers />
          <template v-if="forwarded">
            <label>properties.model <input v-model="props.model" class="field" /></label>
            <label>properties.temperature <input v-model.number="props.temperature" type="number" step="0.1" class="field w-20" /></label>
          </template>
        </div>
      </div>
      <div class="min-h-0 flex-1">
        <OverrideProvider v-if="forwarded" :key="agentId + JSON.stringify(props)" :agent-id="agentId" :properties="props" />
        <CopilotChat v-else :key="agentId" :agent-id="agentId" />
      </div>
    </div>
  </DemoFrame>
</template>
