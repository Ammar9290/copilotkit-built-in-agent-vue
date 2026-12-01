<script setup lang="ts">
/**
 * Copilot Runtime › Forwarding request headers to your agent. A provider of
 * its own sends these headers on every runtime request; the runtime
 * (server.ts: forwardHeaders deny x-internal-debug, denyPrefixes x-acme-)
 * forwards what survives to `my_agent`, the HttpAgent on :8000, which
 * records what it received (GET /harness/remote-agui).
 */
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import { RUNTIME_URL } from "@/config";

const headers = {
  authorization: "Bearer demo-token",
  "x-tenant-id": "acme",
  "x-internal-debug": "1",
  "x-acme-trace": "trace-123",
  "x-request-id": "rid-1",
};
</script>

<template>
  <CopilotKitProvider :runtime-url="RUNTIME_URL" :headers="headers">
    <CopilotChat agent-id="my_agent" />
  </CopilotKitProvider>
</template>
