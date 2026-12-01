<script setup lang="ts">
/**
 * Model Selection: one runtime agent per model sample on the page
 * (backend/agents/models.ts › MODEL_AGENTS). Ask "Which company trained
 * you?" on each. Key status comes from GET /harness/env.
 *
 * `model-overridable` is wrapped in its own provider whose `properties`
 * carry the model the browser picks (see OverrideProvider.vue).
 */
import { computed, onMounted, ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import OverrideProvider from "@/demos/model-selection/OverrideProvider.vue";
import { harness } from "@/lib/harness";

type Env = { keys: Record<string, boolean>; modelAgents: Record<string, { label: string; needs: string }> };
const env = ref<Env | null>(null);
onMounted(async () => (env.value = await harness<Env>("env")));

const agentId = ref("model-openai");
const options = computed(() =>
  Object.entries(env.value?.modelAgents ?? {}).map(([id, a]) => ({
    id,
    label: a.label,
    hint: `needs ${a.needs}${a.needs in (env.value?.keys ?? {}) ? (env.value!.keys[a.needs] ? " (set)" : " (NOT set)") : ""}`,
  })),
);
const needs = computed(() => env.value?.modelAgents[agentId.value]?.needs ?? "");
const keySet = computed(() => env.value?.keys[needs.value]);

const OVERRIDE_MODELS = ["openai:gpt-6-luna", "anthropic:claude-sonnet-4-6", "google:gemini-3.8-flash"];
const overrideModel = ref(OVERRIDE_MODELS[1]);
</script>

<template>
  <DemoFrame parent-path="/built-in-agent/model-selection" :subtitle="`agent ${agentId}`">
    <div class="flex h-full flex-col">
      <div class="shrink-0 space-y-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        <AgentPicker v-model="agentId" :options="options" />
        <p class="text-slate-500" data-testid="model-key-status">
          needs <code>{{ needs }}</code>
          <template v-if="keySet !== undefined"> · {{ keySet ? "set in the runtime env" : "NOT set: expect RUN_ERROR" }}</template>
        </p>
        <div v-if="agentId === 'model-overridable'" class="flex flex-wrap items-center gap-2">
          <span class="text-slate-500">properties.model =</span>
          <AgentPicker v-model="overrideModel" testid="override-model" :options="OVERRIDE_MODELS.map((m) => ({ id: m, label: m }))" />
        </div>
      </div>
      <div class="min-h-0 flex-1">
        <OverrideProvider
          v-if="agentId === 'model-overridable'"
          :key="overrideModel"
          :agent-id="agentId"
          :properties="{ model: overrideModel }"
        />
        <CopilotChat v-else :key="agentId" :agent-id="agentId" />
      </div>
    </div>
  </DemoFrame>
</template>
