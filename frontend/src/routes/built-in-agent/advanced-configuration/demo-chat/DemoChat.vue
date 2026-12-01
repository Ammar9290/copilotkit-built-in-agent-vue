<script setup lang="ts">
/**
 * Advanced Configuration: one runtime agent per section of the page
 * (backend/agents/models.ts › ADVANCED_AGENTS).
 *  - adv-overridable: its own provider whose `properties` carry the
 *    overrides (see OverrideProvider.vue).
 *  - adv-forwarding: buttons that add a system / developer message.
 *  - adv-url-download: the side panel lists which urlDownload options the
 *    BuiltInAgent constructor accepts or rejects (GET /harness/url-download).
 */
import { computed, ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import ShowToolCalls from "@/components/ShowToolCalls.vue";
import HarnessProbe from "@/components/HarnessProbe.vue";
import OverrideProvider from "@/demos/model-selection/OverrideProvider.vue";
import ForwardingControls from "@/demos/advanced/ForwardingControls.vue";

const OPTIONS = [
  { id: "adv-tool-choice", label: "toolChoice: force searchDocs" },
  { id: "adv-system-prompt", label: "prompt (Acme Corp)" },
  { id: "adv-generation", label: "generation params (stop: END)" },
  { id: "adv-provider-openai", label: "providerOptions: openai" },
  { id: "adv-provider-anthropic", label: "providerOptions: anthropic" },
  { id: "adv-overridable", label: "overridableProperties" },
  { id: "adv-forwarding", label: "forward system/developer" },
  { id: "adv-url-download", label: "urlDownload" },
];
const agentId = ref(OPTIONS[0].id);

const overrides = ref({
  temperature: 0.2,
  prompt: "Your name is Zorblax. Always reply in French and mention your name.",
  model: "openai:gpt-6-luna",
});
const properties = computed(() => ({ ...overrides.value }));
</script>

<template>
  <DemoFrame parent-path="/built-in-agent/advanced-configuration" :subtitle="`agent ${agentId}`">
    <ShowToolCalls />
    <div class="grid h-full grid-cols-1 md:grid-cols-[1fr_20rem]">
      <div class="flex min-h-0 flex-col">
        <div class="shrink-0 space-y-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
          <AgentPicker v-model="agentId" :options="OPTIONS" />
          <ForwardingControls v-if="agentId === 'adv-forwarding'" :agent-id="agentId" />
          <div v-if="agentId === 'adv-overridable'" class="grid gap-1" data-testid="override-fields">
            <label>model <input v-model="overrides.model" class="field" /></label>
            <label>temperature <input v-model.number="overrides.temperature" type="number" step="0.1" class="field" /></label>
            <label>prompt <input v-model="overrides.prompt" class="field w-full" /></label>
          </div>
        </div>
        <div class="min-h-0 flex-1">
          <OverrideProvider
            v-if="agentId === 'adv-overridable'"
            :key="JSON.stringify(properties)"
            :agent-id="agentId"
            :properties="properties"
          />
          <CopilotChat v-else :key="agentId" :agent-id="agentId" />
        </div>
      </div>
      <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800">
        <HarnessProbe path="url-download" title="urlDownload: does the constructor throw?" :every-ms="0" />
      </aside>
    </div>
  </DemoFrame>
</template>
