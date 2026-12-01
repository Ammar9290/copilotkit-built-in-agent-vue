<script setup lang="ts">
/** Harness: polls GET /harness/<path> on the runtime server and prints the JSON. */
import { onBeforeUnmount, onMounted, ref } from "vue";
import { harness } from "@/lib/harness";

const props = withDefaults(defineProps<{ path: string; title: string; everyMs?: number }>(), { everyMs: 2000 });
const data = ref<unknown>(null);
const error = ref("");
let timer: ReturnType<typeof setInterval> | undefined;

async function load() {
  try {
    data.value = await harness(props.path);
    error.value = "";
  } catch (e) {
    error.value = (e as Error).message;
  }
}

onMounted(() => {
  void load();
  if (props.everyMs > 0) timer = setInterval(load, props.everyMs);
});
onBeforeUnmount(() => timer && clearInterval(timer));
</script>

<template>
  <div class="text-xs" :data-testid="`probe-${path}`">
    <p class="mb-1 font-semibold uppercase tracking-wide text-slate-500">{{ title }}</p>
    <p v-if="error" class="text-rose-600">{{ error }}</p>
    <pre v-else class="max-h-72 overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-2 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{{ JSON.stringify(data, null, 2) }}</pre>
  </div>
</template>
