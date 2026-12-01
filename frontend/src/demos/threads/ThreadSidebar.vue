<script setup lang="ts">
// Headless Threads › List and manage threads with useThreads
// (doc file: src/components/ThreadSidebar.vue), with the pagination step
// folded in (doc: useThreads({ agentId: "my-agent", limit: 20 })).
// The harness line at the bottom shows `error`, which the doc sample does
// not render, so a failing thread backend is visible.
import {
  useCopilotChatConfiguration,
  useThreads,
} from "@copilotkit/vue/v2";

const config = useCopilotChatConfiguration();
const {
  threads,
  isLoading,
  renameThread,
  archiveThread,
  deleteThread,
  hasMoreThreads,
  isFetchingMoreThreads,
  fetchMoreThreads,
  error,
} = useThreads({ agentId: "my-agent", limit: 20 });
</script>

<template>
  <p v-if="isLoading">Loading…</p>
  <ul v-else>
    <li v-for="thread in threads" :key="thread.id">
      <button
        @click="config?.setActiveThreadId(thread.id, { explicit: true })"
      >
        {{ thread.name ?? "New conversation" }}
      </button>
      <button @click="renameThread(thread.id, 'Renamed')">Rename</button>
      <button @click="archiveThread(thread.id)">Archive</button>
      <button @click="deleteThread(thread.id)">Delete</button>
    </li>
  </ul>
  <button
    v-if="hasMoreThreads"
    :disabled="isFetchingMoreThreads"
    @click="fetchMoreThreads"
  >
    {{ isFetchingMoreThreads ? "Loading…" : "Load more" }}
  </button>
  <p class="mt-3 text-xs text-slate-500" data-testid="threads-status">
    harness: isLoading={{ isLoading }} · threads={{ threads.length }} · error={{ error?.message ?? "none" }}
  </p>
</template>
