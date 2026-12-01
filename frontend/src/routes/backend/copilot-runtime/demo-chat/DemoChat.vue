<script setup lang="ts">
/**
 * Copilot Runtime: what the runtime advertises, the `default` agent, header
 * forwarding to a remote AG-UI agent, and the direct-connection sample.
 */
import { computed, onMounted, ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import HarnessProbe from "@/components/HarnessProbe.vue";
import DirectAgent from "@/demos/runtime/DirectAgent.vue";
import HeaderForwarding from "@/demos/runtime/HeaderForwarding.vue";
import { RUNTIME_URL } from "@/config";

const tab = ref("GET /info");
const info = ref<{ version?: string; mode?: string; agents?: Record<string, { className?: string }> } | null>(null);
onMounted(async () => (info.value = await (await fetch(`${RUNTIME_URL}/info`)).json()));
const agents = computed(() => Object.entries(info.value?.agents ?? {}));
</script>

<template>
  <DemoFrame parent-path="/backend/copilot-runtime" subtitle="runtime /info · default agent · headers · direct">
    <DemoTabs v-model="tab" :tabs="['GET /info', 'Default agent', 'Header forwarding', 'Direct connection']">
      <div v-if="tab === 'GET /info'" class="h-full overflow-y-auto p-4 text-sm" data-testid="runtime-info">
        <p>
          <code>GET {{ RUNTIME_URL }}/info</code> → version <strong>{{ info?.version }}</strong>, mode
          <strong>{{ info?.mode }}</strong>, <strong>{{ agents.length }}</strong> agents (the keys the frontend may ask for):
        </p>
        <ul class="mt-2 columns-2 text-xs md:columns-3">
          <li v-for="[id, a] in agents" :key="id"><code>{{ id }}</code> <span class="text-slate-500">{{ a.className }}</span></li>
        </ul>
      </div>
      <CopilotChat v-else-if="tab === 'Default agent'" />
      <div v-else-if="tab === 'Header forwarding'" class="grid h-full grid-cols-1 md:grid-cols-[1fr_22rem]">
        <div class="min-h-0"><HeaderForwarding /></div>
        <aside class="min-h-0 overflow-y-auto border-l border-slate-200 p-3 dark:border-slate-800">
          <HarnessProbe path="remote-agui" title="Headers the :8000 agent received" />
        </aside>
      </div>
      <DirectAgent v-else />
    </DemoTabs>
  </DemoFrame>
</template>
