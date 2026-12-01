<script setup lang="ts">
// Tool Call Rendering › Custom catch-all: the doc passes `BrandedToolCard`
// but does not show it. It receives useDefaultRenderTool's render props.
const props = defineProps<{
  name: string;
  toolCallId: string;
  parameters: unknown;
  status: "inProgress" | "executing" | "complete";
  result: string | undefined;
}>();
</script>

<template>
  <article class="branded" :data-status="props.status" data-testid="branded-tool-card">
    <header>
      <span>⚡ {{ props.name }}</span>
      <span class="status">{{ props.status }}</span>
    </header>
    <pre>{{ JSON.stringify(props.parameters) }}</pre>
    <pre v-if="props.result">→ {{ props.result }}</pre>
  </article>
</template>

<style scoped>
.branded {
  margin: 0.5rem 0;
  border-radius: 0.75rem;
  background: #1e1b4b;
  color: #e0e7ff;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
}
.branded header {
  display: flex;
  justify-content: space-between;
  font-weight: 600;
}
.branded pre {
  white-space: pre-wrap;
  opacity: 0.85;
}
</style>
