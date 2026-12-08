<script setup lang="ts">
/**
 * ADDED 2026-12-08 (owner's request): Components and surfaces
 * (https://docs.copilotkit.ai/generative-ui/components, React sidebar, Vue tab).
 * The tab's code is a whole app (its own main.ts with the chart and map plugins, an App.vue
 * with its own CopilotKitProvider :generativeUI, and its own server.ts), so it runs alone in
 * frontend-genui/ (Vite :5181, runtime :8482) and changes nothing on the other pages.
 * This route only forwards there.
 */
import DemoFrame from "@/components/DemoFrame.vue";

if (typeof window !== "undefined") window.location.replace("http://localhost:5181/");
</script>

<template>
  <DemoFrame parent-path="/generative-ui/components" subtitle="runs in frontend-genui/ (:5181)">
    <p class="p-4">This demo runs in <code>frontend-genui/</code> (:5181).</p>
  </DemoFrame>
</template>
