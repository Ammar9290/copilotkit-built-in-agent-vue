<script setup lang="ts">
// Prebuilt Components › Starter suggestions: called in a child component of
// CopilotKitProvider; the nearest chat surface picks it up.
import { useConfigureSuggestions } from "@copilotkit/vue/v2";

useConfigureSuggestions({
  suggestions: [{ title: "Summarize", message: "Summarize this page" }],
});
</script>

<template>
  <span hidden />
</template>
