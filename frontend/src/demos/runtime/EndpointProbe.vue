<script setup lang="ts">
/**
 * Runtime HTTP endpoints: each documented route, called from the browser,
 * with the raw status and body. One thread id is shared, so after "run" the
 * thread routes have something to return. Rows run top to bottom with
 * "Run all".
 */
import { ref } from "vue";
import { RUNTIME_URL } from "@/config";
import { RUNTIME_SINGLE_URL, raw, runAgentInput, type RawResponse } from "@/lib/harness";

const threadId = ref(crypto.randomUUID());
const json = { "content-type": "application/json" };

interface Probe {
  id: string;
  label: string;
  doc: string;
  call: () => Promise<RawResponse>;
}

const PROBES: Probe[] = [
  { id: "info", label: "GET /info", doc: "200, registered agents", call: () => raw(`${RUNTIME_URL}/info`) },
  {
    id: "run",
    label: "POST /agent/router-custom/run",
    doc: "200, SSE stream of AG-UI events",
    call: () => raw(`${RUNTIME_URL}/agent/router-custom/run`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(threadId.value)) }),
  },
  {
    id: "connect",
    label: "POST /agent/router-custom/connect",
    doc: "200, SSE replay of the thread",
    call: () => raw(`${RUNTIME_URL}/agent/router-custom/connect`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(threadId.value)) }),
  },
  {
    id: "connect-fresh",
    label: "POST /agent/default/connect (fresh thread)",
    doc: "empty stream, not 404 (InMemoryAgentRunner)",
    call: () => raw(`${RUNTIME_URL}/agent/default/connect`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(crypto.randomUUID())) }),
  },
  {
    id: "connect-unknown",
    label: "POST /agent/nope/connect",
    doc: '404 {"error":"Agent not found"}',
    call: () => raw(`${RUNTIME_URL}/agent/nope/connect`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(crypto.randomUUID())) }),
  },
  { id: "stop", label: "POST /agent/router-custom/stop/:threadId", doc: "stops the run (none active here)", call: () => raw(`${RUNTIME_URL}/agent/router-custom/stop/${threadId.value}`, { method: "POST" }) },
  {
    id: "stop-bad",
    label: "POST /agent/router-custom/stop/:threadId { nope }",
    doc: "400, any key other than runId",
    call: () => raw(`${RUNTIME_URL}/agent/router-custom/stop/${threadId.value}`, { method: "POST", headers: json, body: JSON.stringify({ nope: 1 }) }),
  },
  { id: "transcribe", label: "POST /transcribe", doc: "transcription (none configured)", call: () => raw(`${RUNTIME_URL}/transcribe`, { method: "POST" }) },
  { id: "threads", label: "GET /threads", doc: "403 without identifyUser", call: () => raw(`${RUNTIME_URL}/threads`) },
  { id: "messages", label: "GET /threads/:threadId/messages", doc: "the thread's messages", call: () => raw(`${RUNTIME_URL}/threads/${threadId.value}/messages`) },
  { id: "events", label: "GET /threads/:threadId/events", doc: "compacted AG-UI events", call: () => raw(`${RUNTIME_URL}/threads/${threadId.value}/events`) },
  { id: "state", label: "GET /threads/:threadId/state", doc: "last state snapshot", call: () => raw(`${RUNTIME_URL}/threads/${threadId.value}/state`) },
  { id: "clear", label: "POST /threads/clear", doc: "403 without identifyUser", call: () => raw(`${RUNTIME_URL}/threads/clear`, { method: "POST" }) },
  { id: "inspector", label: "GET /inspector-metadata", doc: "204 without Intelligence", call: () => raw(`${RUNTIME_URL}/inspector-metadata`) },
  {
    id: "single-info",
    label: 'single-route: POST { "method": "info" }',
    doc: "info through the envelope",
    call: () => raw(RUNTIME_SINGLE_URL, { method: "POST", headers: json, body: JSON.stringify({ method: "info" }) }),
  },
  { id: "single-get-info", label: "single-route: GET /info", doc: "404 (mismatched pair)", call: () => raw(`${RUNTIME_SINGLE_URL}/info`) },
];

const results = ref<Record<string, RawResponse>>({});
async function call(p: Probe) {
  results.value = { ...results.value, [p.id]: await p.call() };
}
async function runAll() {
  for (const p of PROBES) await call(p);
}
</script>

<template>
  <div class="h-full overflow-y-auto p-4 text-xs" data-testid="endpoint-probe">
    <div class="mb-3 flex items-center gap-3">
      <button type="button" class="btn btn-primary" data-testid="run-all" @click="runAll">Run all</button>
      <span class="text-slate-500">threadId <code>{{ threadId }}</code></span>
    </div>
    <table class="w-full border-collapse">
      <thead>
        <tr class="text-left text-slate-500">
          <th class="py-1 pr-2">Route</th>
          <th class="py-1 pr-2">Doc says</th>
          <th class="py-1 pr-2">Status</th>
          <th class="py-1">Body (first 300 chars)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in PROBES" :key="p.id" class="border-t border-slate-200 align-top dark:border-slate-800" :data-probe="p.id">
          <td class="py-1 pr-2"><button type="button" class="underline underline-offset-2" @click="call(p)">{{ p.label }}</button></td>
          <td class="py-1 pr-2 text-slate-500">{{ p.doc }}</td>
          <td class="py-1 pr-2 font-mono" :data-status="results[p.id]?.status">{{ results[p.id]?.status ?? "–" }}</td>
          <td class="py-1 font-mono break-all text-slate-600 dark:text-slate-400">{{ results[p.id]?.body.slice(0, 300) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
