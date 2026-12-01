<script setup lang="ts">
/**
 * AgentRunner checks, called from the browser:
 *  - a second run on a busy thread, against the main runtime
 *    (onConcurrentRun default "throw") and /api/copilotkit-supersede;
 *  - stopping an active run;
 *  - SqliteAgentRunner's thread read routes (doc: 422).
 * All runs use the scripted `slow` agent (~6 s, no model key).
 */
import { ref } from "vue";
import { RUNTIME_URL } from "@/config";
import { RUNTIME_SQLITE_URL, RUNTIME_SUPERSEDE_URL, raw, runAgentInput } from "@/lib/harness";

const json = { "content-type": "application/json" };
const lines = ref<string[]>([]);
const log = (s: string) => (lines.value = [...lines.value, s]);
const ticks = (s: string) => (s.match(/tick \d/g) ?? []).length;
const firstError = (s: string) => /"type":"RUN_ERROR"[^}]*"message":"([^"]+)"/.exec(s)?.[1];

async function busyThread(base: string, label: string) {
  const tid = crypto.randomUUID();
  log(`${label}: run #1 on ${tid.slice(0, 8)}…`);
  const first = raw(`${base}/agent/slow/run`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(tid)) });
  await new Promise((r) => setTimeout(r, 1500));
  const second = await raw(`${base}/agent/slow/run`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(tid)) });
  log(`${label}: run #2 → ${second.status}, ${firstError(second.body) ? `RUN_ERROR "${firstError(second.body)}"` : `${ticks(second.body)} ticks`}`);
  const f = await first;
  log(`${label}: run #1 → ${ticks(f.body)}/6 ticks${firstError(f.body) ? `, RUN_ERROR "${firstError(f.body)}"` : ""}`);
}

async function stopActive() {
  const tid = crypto.randomUUID();
  const first = raw(`${RUNTIME_URL}/agent/slow/run`, { method: "POST", headers: json, body: JSON.stringify(runAgentInput(tid)) });
  await new Promise((r) => setTimeout(r, 1500));
  const stop = await raw(`${RUNTIME_URL}/agent/slow/stop/${tid}`, { method: "POST" });
  log(`stop: ${stop.status} ${stop.body}`);
  log(`stopped run → ${ticks((await first).body)}/6 ticks`);
}

async function sqliteReads() {
  const tid = crypto.randomUUID();
  for (const r of ["messages", "events", "state"]) {
    const res = await raw(`${RUNTIME_SQLITE_URL}/threads/${tid}/${r}`);
    log(`sqlite GET /threads/:id/${r} → ${res.status}`);
  }
}

async function runAll() {
  lines.value = [];
  await busyThread(RUNTIME_URL, "main (throw)");
  await busyThread(RUNTIME_SUPERSEDE_URL, "supersede");
  await stopActive();
  await sqliteReads();
  log("done");
}
</script>

<template>
  <div class="text-xs" data-testid="runner-probe">
    <div class="mb-2 flex flex-wrap gap-2">
      <button type="button" class="btn btn-primary" data-testid="runner-run-all" @click="runAll">Run all checks</button>
      <button type="button" class="btn" @click="busyThread(RUNTIME_URL, 'main (throw)')">busy thread: throw</button>
      <button type="button" class="btn" @click="busyThread(RUNTIME_SUPERSEDE_URL, 'supersede')">busy thread: supersede</button>
      <button type="button" class="btn" @click="stopActive">stop active run</button>
      <button type="button" class="btn" @click="sqliteReads">sqlite read routes</button>
    </div>
    <pre class="min-h-24 whitespace-pre-wrap rounded bg-slate-100 p-2 dark:bg-slate-800" data-testid="runner-log">{{ lines.join("\n") }}</pre>
  </div>
</template>
