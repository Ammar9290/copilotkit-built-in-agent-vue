<script setup lang="ts">
// ADDED: a plan card for State and actions › Send a click to the agent (the page shows only `events`).
defineProps<{ plan: string; price?: number; onChoose?: (args: { plan: string }) => unknown }>();
</script>

<template>
  <article data-testid="plan-card" class="harness-tile">
    <h4>{{ plan }}</h4>
    <p v-if="price !== undefined">{{ "$" + price }} / month</p>
    <button v-if="onChoose" type="button" @click="onChoose({ plan })">Choose {{ plan }}</button>
  </article>
</template>
