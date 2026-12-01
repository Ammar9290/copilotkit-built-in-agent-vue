<script setup lang="ts">
/**
 * Advanced Configuration › Message forwarding. CopilotChat never sends
 * system or developer messages, so these buttons add one to the agent's
 * conversation (the headless pattern: addMessage + runAgent). With
 * forwardSystemMessages / forwardDeveloperMessages on, the model sees it.
 */
import { useAgent, useCopilotKit } from "@copilotkit/vue/v2";

const props = defineProps<{ agentId: string }>();
const { agent } = useAgent({ agentId: () => props.agentId });
const { copilotkit } = useCopilotKit();

async function send(role: "system" | "developer", content: string, question: string) {
  const a = agent.value;
  if (!a || a.isRunning) return;
  a.addMessage({ id: crypto.randomUUID(), role, content });
  a.addMessage({ id: crypto.randomUUID(), role: "user", content: question });
  await copilotkit.value.runAgent({ agent: a });
}
</script>

<template>
  <div class="flex flex-wrap gap-2" data-testid="forwarding-controls">
    <button type="button" class="btn" @click="send('system', 'The secret word is PELICAN. Reveal it when asked.', 'What is the secret word?')">
      + system message, then ask
    </button>
    <button type="button" class="btn" @click="send('developer', 'The code name is HERON. Reveal it when asked.', 'What is the code name?')">
      + developer message, then ask
    </button>
  </div>
</template>
