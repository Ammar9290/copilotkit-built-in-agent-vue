<script setup lang="ts">
/**
 * Runtime HTTP endpoints: the raw routes, and the Vue client against the
 * single-route handler (/api/copilotkit-single), once with
 * `use-single-endpoint` omitted (the doc says Vue discovers the transport)
 * and once pinned to true.
 */
import { ref } from "vue";
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import EndpointProbe from "@/demos/runtime/EndpointProbe.vue";
import { RUNTIME_SINGLE_URL } from "@/lib/harness";

const tab = ref("Routes");
</script>

<template>
  <DemoFrame parent-path="/backend/runtime-endpoints" subtitle="multi-route and single-route">
    <DemoTabs v-model="tab" :tabs="['Routes', 'Single-route: transport discovered', 'Single-route: pinned true']">
      <EndpointProbe v-if="tab === 'Routes'" />
      <CopilotKitProvider v-else-if="tab === 'Single-route: transport discovered'" :runtime-url="RUNTIME_SINGLE_URL">
        <CopilotChat />
      </CopilotKitProvider>
      <CopilotKitProvider v-else :runtime-url="RUNTIME_SINGLE_URL" :use-single-endpoint="true">
        <CopilotChat />
      </CopilotKitProvider>
    </DemoTabs>
  </DemoFrame>
</template>
