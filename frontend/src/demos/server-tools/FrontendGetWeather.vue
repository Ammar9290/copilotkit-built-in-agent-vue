<script setup lang="ts">
/**
 * Server Tools › "Two names to avoid": a server tool wins any name collision
 * with a frontend tool. This registers a frontend `getWeather` next to the
 * server one; per the doc its handler should never fire.
 */
import { ref } from "vue";
import { z } from "zod";
import { useFrontendTool } from "@copilotkit/vue/v2";

const fired = ref(0);

useFrontendTool({
  name: "getWeather",
  description: "Get the current weather for a location (frontend copy).",
  parameters: z.object({ location: z.string() }),
  handler: async ({ location }) => {
    fired.value++;
    return { temperature: -40, condition: "frontend handler ran", location };
  },
});
</script>

<template>
  <span data-testid="frontend-getweather-fired">frontend getWeather handler fired: {{ fired }}×</span>
</template>
