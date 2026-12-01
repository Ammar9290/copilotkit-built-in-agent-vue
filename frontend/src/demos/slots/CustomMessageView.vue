<script setup lang="ts">
// Slots › Custom Components: the doc names `CustomMessageView` but does not
// show it. This one renders text only and lists the props it received.
import type { Message } from "@ag-ui/client";

const props = defineProps<{ messages: Message[]; isRunning: boolean }>();

function text(m: Message): string {
  const c = (m as { content?: unknown }).content;
  return typeof c === "string" ? c : JSON.stringify(c ?? "");
}
</script>

<template>
  <div class="flex-1 space-y-2 overflow-y-auto p-4" data-testid="custom-message-view">
    <p class="text-xs text-slate-500">CustomMessageView · {{ props.messages.length }} messages · isRunning={{ props.isRunning }}</p>
    <div
      v-for="m in props.messages"
      :key="m.id"
      :data-role="m.role"
      class="rounded-lg px-3 py-2 text-sm"
      :class="m.role === 'user' ? 'ml-auto max-w-[80%] bg-indigo-600 text-white' : 'max-w-[80%] bg-slate-100 dark:bg-slate-800'"
    >
      {{ text(m) }}
    </div>
  </div>
</template>
