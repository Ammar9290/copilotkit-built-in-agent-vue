<script setup lang="ts">
// HITL › Pattern 1 (doc file: src/components/MeetingApproval.vue). Unchanged.
import { z } from "zod";
import { useHumanInTheLoop } from "@copilotkit/vue/v2";
import TimePickerCard from "./TimePickerCard.vue";

useHumanInTheLoop({
  name: "schedule_meeting",
  description: "Ask the user to select a meeting time.",
  parameters: z.object({
    topic: z.string(),
    attendee: z.string(),
  }),
  // Doc-vs-types: VueHumanInTheLoopRenderFn wants a component that accepts
  // every render prop; the doc's TimePickerCard declares only args/respond.
  // The cast only makes it compile (README known issues).
  render: TimePickerCard as never,
});
</script>

<template><p>Meeting approval tool registered.</p></template>
