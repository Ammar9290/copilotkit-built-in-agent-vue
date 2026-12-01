<script setup lang="ts">
/** A row of buttons for choosing which runtime agent a demo talks to. */
defineProps<{ options: { id: string; label: string; hint?: string }[]; testid?: string }>();
const model = defineModel<string>({ required: true });
</script>

<template>
  <div class="flex flex-wrap gap-1" :data-testid="testid ?? 'agent-picker'">
    <button
      v-for="o in options"
      :key="o.id"
      type="button"
      class="tab"
      :aria-pressed="model === o.id"
      :data-agent="o.id"
      :title="o.hint"
      @click="model = o.id"
    >
      {{ o.label }}
    </button>
  </div>
</template>
