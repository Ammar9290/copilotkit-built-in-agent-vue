<script setup lang="ts">
// HITL › Pattern 1 (doc file: src/components/TimePickerCard.vue). Classes added.
const props = defineProps<{
  args: { topic?: string; attendee?: string };
  respond?: (result: unknown) => Promise<void>;
}>();
</script>

<template>
  <section class="time-picker" data-testid="time-picker">
    <p>Pick a time for {{ props.args.topic ?? "the meeting" }}</p>
    <button
      :disabled="!props.respond"
      @click="props.respond?.({ chosen_time: '09:00' })"
    >
      Tomorrow at 09:00
    </button>
  </section>
</template>

<style scoped>
.time-picker {
  margin: 0.5rem 0;
  border-radius: 0.75rem;
  border: 1px solid #fcd34d;
  background: #fffbeb;
  color: #78350f;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
}
.time-picker button {
  margin-top: 0.5rem;
  border-radius: 0.5rem;
  background: #d97706;
  color: white;
  padding: 0.25rem 0.75rem;
}
.time-picker button:disabled {
  opacity: 0.4;
}
</style>
