<script setup lang="ts">
// ADDED: stand-in for `Airport` (Adopt from A2UI), never defined on the page.
defineProps<{ code: string; city: string }>();
</script>

<template>
  <div data-testid="airport" class="harness-tile">
    <p class="harness-hero">{{ code }}</p>
    <p class="harness-muted">{{ city }}</p>
  </div>
</template>
