<script setup lang="ts">
/**
 * Slots: one tab per code sample on the doc page, in page order. Every
 * sample renders <CopilotChat /> with no agent-id, so all of them talk to
 * the `default` agent.
 */
import { ref } from "vue";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import WelcomeScreen from "@/demos/slots/WelcomeScreen.vue";
import AssistantMessage from "@/demos/slots/AssistantMessage.vue";
import Disclaimer from "@/demos/slots/Disclaimer.vue";
import TailwindClasses from "@/demos/slots/TailwindClasses.vue";
import PropsOverride from "@/demos/slots/PropsOverride.vue";
import CustomComponents from "@/demos/slots/CustomComponents.vue";
import TwoLevels from "@/demos/slots/TwoLevels.vue";
import ThreeLevels from "@/demos/slots/ThreeLevels.vue";
import Labels from "@/demos/slots/Labels.vue";

const SAMPLES = {
  "Welcome screen": WelcomeScreen,
  "Assistant message": AssistantMessage,
  Disclaimer: Disclaimer,
  "Tailwind classes": TailwindClasses,
  "Props override": PropsOverride,
  "Custom component": CustomComponents,
  "Two levels": TwoLevels,
  "Three levels": ThreeLevels,
  Labels: Labels,
} as const;
const tabs = Object.keys(SAMPLES) as (keyof typeof SAMPLES)[];
const tab = ref<string>(tabs[0]);
</script>

<template>
  <DemoFrame parent-path="/custom-look-and-feel/slots" subtitle="9 slot samples · agent default">
    <DemoTabs v-model="tab" :tabs="tabs">
      <div class="flex h-full flex-col">
        <component :is="SAMPLES[tab as keyof typeof SAMPLES]" :key="tab" />
      </div>
    </DemoTabs>
  </DemoFrame>
</template>
