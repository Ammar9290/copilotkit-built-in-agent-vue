<script setup lang="ts">
/** Components as Tools: the doc's AgentExperience under the app-root provider. */
import DemoFrame from "@/components/DemoFrame.vue";
import AgentExperience from "@/demos/tool-based/AgentExperience.vue";
</script>

<template>
  <DemoFrame parent-path="/generative-ui/tool-based" subtitle="useComponent(show_weather) · agent default">
    <AgentExperience />
  </DemoFrame>
</template>
