<script setup lang="ts">
// Tool Call Rendering › Per-tool renderers, step 1
// (doc file: src/components/WeatherToolCard.vue). Classes added.
defineProps<{
  parameters: { city?: string };
  status: "inProgress" | "executing" | "complete";
  result?: string;
}>();
</script>

<template>
  <p v-if="status !== 'complete'" class="weather-tool-card" data-testid="weather-tool-card-pending">Checking {{ parameters.city ?? "…" }}</p>
  <article v-else class="weather-tool-card" data-testid="weather-tool-card">
    <strong>{{ parameters.city }}</strong>
    <pre>{{ result }}</pre>
  </article>
</template>

<style scoped>
.weather-tool-card {
  margin: 0.5rem 0;
  border-radius: 0.75rem;
  border: 1px solid #7dd3fc;
  background: #f0f9ff;
  color: #0c4a6e;
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
}
.weather-tool-card pre {
  white-space: pre-wrap;
}
</style>
