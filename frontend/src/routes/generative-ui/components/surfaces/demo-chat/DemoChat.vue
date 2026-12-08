<script setup lang="ts">
/**
 * ADDED 2026-12-08 (owner's request): Components and surfaces › Surfaces
 * (https://docs.copilotkit.ai/generative-ui/components/surfaces, React sidebar, Vue tab).
 * The sub-pages need their own CopilotKitProvider :generativeUI and the chart and map plugins, so they
 * run in frontend-genui/ (Vite :5181, src/subpages/) next to the Components and surfaces page.
 * This route only forwards there.
 */
import DemoFrame from "@/components/DemoFrame.vue";

if (typeof window !== "undefined") window.location.replace("http://localhost:5181/surfaces");
</script>

<template>
  <DemoFrame parent-path="/generative-ui/components/surfaces" subtitle="runs in frontend-genui/ (:5181)">
    <p class="p-4">This demo runs in <code>frontend-genui/</code> (:5181/surfaces).</p>
  </DemoFrame>
</template>
