<script setup lang="ts">
// ADDED: a `ProductCard` for catalogs whose page names one but prints none.
defineProps<{ name?: string; price?: number; productId?: string; inCart?: number }>();
</script>

<template>
  <article data-testid="stand-in-product-card" class="harness-tile">
    <h4>{{ name }}</h4>
    <p v-if="price !== undefined">{{ "$" + price }}</p>
    <p v-if="productId !== undefined"><code>{{ productId }}</code></p>
    <p v-if="inCart !== undefined" data-testid="in-cart">In cart: {{ inCart }}</p>
  </article>
</template>
