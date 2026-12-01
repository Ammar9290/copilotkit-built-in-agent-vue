<script setup lang="ts">
/**
 * Server Tools: chat with the two doc agents.
 *  - `server-tools`: the first sample (getWeather, maxSteps: 2), with a
 *    colliding frontend `getWeather` mounted to test the name-collision rule.
 *  - `server-tools-multi`: searchDocs, createTicket, getUser (throws),
 *    bookFlight (complex schema) and getCircular (unserializable result), maxSteps: 5.
 */
import { ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import AgentPicker from "@/components/AgentPicker.vue";
import ShowToolCalls from "@/components/ShowToolCalls.vue";
import FrontendGetWeather from "@/demos/server-tools/FrontendGetWeather.vue";

const agentId = ref("server-tools");
</script>

<template>
  <DemoFrame parent-path="/built-in-agent/server-tools" :subtitle="`defineTool · agent ${agentId}`">
    <ShowToolCalls />
    <div class="flex h-full flex-col">
      <div class="flex shrink-0 flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        <AgentPicker
          v-model="agentId"
          :options="[
            { id: 'server-tools', label: 'getWeather · maxSteps 2' },
            { id: 'server-tools-multi', label: 'multiple tools · maxSteps 5' },
          ]"
        />
        <FrontendGetWeather v-if="agentId === 'server-tools'" class="text-slate-500" />
      </div>
      <div class="min-h-0 flex-1"><CopilotChat :key="agentId" :agent-id="agentId" /></div>
    </div>
  </DemoFrame>
</template>
