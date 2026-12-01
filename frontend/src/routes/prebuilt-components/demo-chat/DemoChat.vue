<script setup lang="ts">
/**
 * Prebuilt Components: the three surfaces, one tab each, over `my-agent`
 * (the doc's drop-in sample), plus the doc's useConfigureSuggestions child.
 * The doc only shows CopilotChat with agent-id="my-agent"; the sidebar and
 * popup get the same agent-id.
 */
import { ref } from "vue";
import { CopilotChat, CopilotPopup, CopilotSidebar } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import Suggestions from "@/demos/prebuilt/Suggestions.vue";

const tab = ref("CopilotChat");
</script>

<template>
  <DemoFrame parent-path="/prebuilt-components" subtitle="three surfaces · agent my-agent">
    <Suggestions />
    <DemoTabs v-model="tab" :tabs="['CopilotChat', 'CopilotSidebar', 'CopilotPopup']">
      <CopilotChat v-if="tab === 'CopilotChat'" agent-id="my-agent" />
      <template v-else-if="tab === 'CopilotSidebar'">
        <main class="flex h-full items-center justify-center p-8 text-center text-sm text-slate-500">
          Your app. The sidebar is docked at the right edge.
        </main>
        <CopilotSidebar agent-id="my-agent" :default-open="true" />
      </template>
      <template v-else>
        <main class="flex h-full items-center justify-center p-8 text-center text-sm text-slate-500">
          Your app. The popup launcher floats bottom-right.
        </main>
        <CopilotPopup agent-id="my-agent" :default-open="true" />
      </template>
    </DemoTabs>
  </DemoFrame>
</template>
