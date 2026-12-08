<script setup lang="ts">
// ADDED: stand-in for `./ProductRow.vue` (Surfaces › Add a page target imports it but never shows it).
// It is the target's fallback (the default slot): the app's own row until the agent renders here.
import type { Product } from "../product";
defineProps<{ products: Product[] }>();
</script>

<template>
  <div data-testid="product-row-fallback" class="harness-row">
    <div v-for="p in products" :key="p.id" class="harness-tile">
      <p><strong>{{ p.name }}</strong></p>
      <p>{{ "$" + p.price }}</p>
      <p class="harness-muted">(app's own row)</p>
    </div>
  </div>
</template>
