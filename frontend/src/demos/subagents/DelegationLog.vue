<script setup lang="ts">
/**
 * Sub-agents › Rendering a live delegation log. The doc describes "a
 * reactive render of the `delegations` slot" in shared state but shows no
 * frontend code. This is the minimal version: useAgent on `subagents`,
 * re-rendering on state change, listing state.delegations. Raw state is
 * printed underneath so an empty log can be told apart from a missing slot.
 */
import { computed } from "vue";
import { useAgent, UseAgentUpdate } from "@copilotkit/vue/v2";

type Delegation = { id?: string; role?: string; sub_agent?: string; task?: string; result?: string; status?: string };

const { agent } = useAgent({
  agentId: "subagents",
  updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
});
const delegations = computed(() => ((agent.value?.state ?? {}) as { delegations?: Delegation[] }).delegations ?? []);
</script>

<template>
  <div class="text-xs" data-testid="delegation-log">
    <p class="mb-2 font-semibold uppercase tracking-wide text-slate-500">Delegation log ({{ delegations.length }})</p>
    <p v-if="!delegations.length" class="text-slate-500" data-testid="delegation-empty">No entries in state.delegations.</p>
    <ol class="space-y-2">
      <li v-for="(d, i) in delegations" :key="d.id ?? i" class="rounded border border-slate-200 p-2 dark:border-slate-700">
        <strong>{{ d.sub_agent ?? d.role ?? "?" }}</strong> {{ d.status ?? "" }}
        <p class="text-slate-500">{{ d.task }}</p>
        <p v-if="d.result" class="mt-1 whitespace-pre-wrap">{{ d.result }}</p>
      </li>
    </ol>
    <p class="mt-4 font-semibold uppercase tracking-wide text-slate-500">agent.state</p>
    <pre class="whitespace-pre-wrap text-slate-500" data-testid="subagents-state">{{ JSON.stringify(agent?.state ?? {}, null, 2) }}</pre>
  </div>
</template>
