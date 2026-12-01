<script setup lang="ts">
// Shared State › "Seed the state so the model sees its shape". The Vue page
// shows this step as a React sample (app/page.tsx, useEffect,
// @copilotkit/react-core/v2). This is its Vue translation, as close as the
// framework allows; the `todos` shape is the doc's.
import { watch } from "vue";
import { useAgent } from "@copilotkit/vue/v2";

const { agent } = useAgent({ agentId: "workspace" });

// Seed the state, so the agent sees the shape of a todo in its prompt
watch(
  agent,
  (a) => {
    if (a && !(a.state as { todos?: unknown })?.todos) {
      a.setState({ todos: [{ text: "Try the agent", done: false }] });
    }
  },
  { immediate: true },
);
</script>

<template>
  <span hidden />
</template>
