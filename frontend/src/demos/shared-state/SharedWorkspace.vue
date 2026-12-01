<script setup lang="ts">
// Shared State (doc file: src/components/SharedWorkspace.vue). The doc shows
// this file in two parts, "Reading agent state" and "Writing agent state";
// both parts are merged here unchanged. The <pre> under the buttons is
// harness output: the raw state, so every write can be checked.
import { computed } from "vue";
import { useAgent, UseAgentUpdate } from "@copilotkit/vue/v2";

type WorkspaceState = {
  notes?: string[];
  preferences?: { tone?: string };
};

const { agent } = useAgent({
  agentId: "workspace",
  updates: [UseAgentUpdate.OnStateChanged],
});
const state = computed(
  () => (agent.value?.state ?? {}) as WorkspaceState,
);

function setTone(tone: string) {
  const current = agent.value;
  if (!current) return;

  const previous = (current.state ?? {}) as WorkspaceState;
  current.setState({
    ...previous,
    preferences: { ...previous.preferences, tone },
  });
}
</script>

<template>
  <ul>
    <li v-for="note in state.notes ?? []" :key="note">{{ note }}</li>
  </ul>
  <button @click="setTone('concise')">Prefer concise answers</button>
  <pre data-testid="shared-state-json">{{ JSON.stringify(agent?.state ?? {}, null, 2) }}</pre>
</template>
