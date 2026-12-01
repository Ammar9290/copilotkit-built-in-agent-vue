<script setup lang="ts">
// Slots › Two levels deep: the doc names `CustomToolbarAction` but does not
// show it. A button that counts its own clicks.
import { ref } from "vue";

const clicks = ref(0);
</script>

<template>
  <button type="button" class="custom-toolbar-action" data-testid="custom-toolbar-action" @click="clicks++">
    👍 Helpful{{ clicks ? ` (${clicks})` : "" }}
  </button>
</template>

<style scoped>
.custom-toolbar-action {
  border-radius: 0.375rem;
  border: 1px solid #c7d2fe;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
}
</style>
