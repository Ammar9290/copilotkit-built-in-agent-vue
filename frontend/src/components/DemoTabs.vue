<script setup lang="ts">
/**
 * Tab strip + body for demo routes that show several doc samples. Only the
 * active tab is mounted, so composables registered by one sample (tools,
 * renderers) unregister when you switch away.
 */
defineProps<{ tabs: string[] }>();
const active = defineModel<string>({ required: true });
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex shrink-0 flex-wrap gap-1 border-b border-slate-200 px-4 py-2 dark:border-slate-800" data-testid="demo-tabs">
      <button v-for="t in tabs" :key="t" type="button" class="tab" :aria-pressed="active === t" @click="active = t">{{ t }}</button>
    </div>
    <div class="min-h-0 flex-1"><slot :tab="active" /></div>
  </div>
</template>
