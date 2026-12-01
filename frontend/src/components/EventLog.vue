<script setup lang="ts">
/**
 * Connect AG-UI agents › Subscribing to AG-UI events: `agent.subscribe`
 * with every callback in the doc's table, in table order. Each row of the
 * tally shows how often that callback fired; the log below has the payloads.
 */
import { computed, ref, watch } from "vue";
import { useAgent } from "@copilotkit/vue/v2";

const props = defineProps<{ agentId?: string }>();
const { agent } = useAgent({ agentId: () => props.agentId });

const TABLE: [group: string, callbacks: string[]][] = [
  ["Run lifecycle", ["onRunStartedEvent", "onRunFinishedEvent", "onRunErrorEvent"]],
  ["Steps", ["onStepStartedEvent", "onStepFinishedEvent"]],
  ["Text messages", ["onTextMessageStartEvent", "onTextMessageContentEvent", "onTextMessageEndEvent"]],
  ["Tool calls", ["onToolCallStartEvent", "onToolCallArgsEvent", "onToolCallEndEvent", "onToolCallResultEvent"]],
  ["State", ["onStateSnapshotEvent", "onStateDeltaEvent"]],
  ["Messages", ["onMessagesSnapshotEvent"]],
  ["Custom", ["onCustomEvent", "onRawEvent"]],
  ["High-level changes", ["onMessagesChanged", "onStateChanged"]],
];
const CALLBACKS = TABLE.flatMap(([, c]) => c);

const counts = ref<Record<string, number>>({});
const lines = ref<{ t: string; name: string; body: string }[]>([]);

function push(name: string, payload: unknown) {
  counts.value = { ...counts.value, [name]: (counts.value[name] ?? 0) + 1 };
  let body = "";
  try {
    const p = payload as { event?: unknown; messages?: unknown; state?: unknown };
    body = JSON.stringify(p?.event ?? (name === "onMessagesChanged" ? { messages: (p.messages as unknown[])?.length } : name === "onStateChanged" ? p.state : payload));
  } catch {
    body = String(payload);
  }
  lines.value = [...lines.value, { t: new Date().toLocaleTimeString(), name, body: body.length > 400 ? `${body.slice(0, 400)}…` : body }].slice(-300);
}

watch(
  agent,
  (current, _prev, onCleanup) => {
    if (!current) return;
    const subscriber: Record<string, (p: unknown) => void> = {};
    for (const name of CALLBACKS) subscriber[name] = (p) => push(name, p);
    const subscription = current.subscribe(subscriber as never);
    onCleanup(() => subscription.unsubscribe());
  },
  { immediate: true },
);

/** The proxy pattern: the class the frontend actually holds for this agent. */
const proxyClass = computed(() => agent.value?.constructor?.name ?? "(not resolved)");

function clear() {
  counts.value = {};
  lines.value = [];
}
</script>

<template>
  <div class="text-xs" data-testid="event-log">
    <p class="mb-2">
      Frontend agent class: <code data-testid="proxy-class">{{ proxyClass }}</code>
      <button type="button" class="ml-2 underline" @click="clear">clear</button>
    </p>
    <table class="mb-3 w-full">
      <tbody>
        <template v-for="[group, cbs] in TABLE" :key="group">
          <tr v-for="(cb, i) in cbs" :key="cb" class="border-t border-slate-200 dark:border-slate-800">
            <td class="w-28 py-0.5 text-slate-500">{{ i === 0 ? group : "" }}</td>
            <td class="py-0.5"><code>{{ cb }}</code></td>
            <td class="py-0.5 text-right font-mono" :data-callback="cb" :class="counts[cb] ? 'text-emerald-600' : 'text-slate-400'">{{ counts[cb] ?? 0 }}</td>
          </tr>
        </template>
      </tbody>
    </table>
    <div class="max-h-80 overflow-y-auto font-mono">
      <p v-if="!lines.length" class="text-slate-500">No events yet. Send a message.</p>
      <div v-for="(l, i) in lines" :key="i" class="break-all"><span class="text-slate-400">{{ l.t }}</span> <strong>{{ l.name }}</strong> {{ l.body }}</div>
    </div>
  </div>
</template>
