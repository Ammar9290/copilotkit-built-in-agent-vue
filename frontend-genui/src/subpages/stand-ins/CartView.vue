<script setup lang="ts">
// ADDED: shows the cart (app state, stand-in store) so a click's effect is visible.
import { useCartStore } from "./index";
const cart = useCartStore();
</script>

<template>
  <div data-testid="cart-view" class="harness-tile">
    <p><strong>Cart (app state, outside the agent)</strong></p>
    <p v-if="cart.items.length === 0" class="harness-muted">Empty</p>
    <ul v-else>
      <li v-for="i in cart.items" :key="i.productId"><code>{{ i.productId }} × {{ i.quantity }}</code></li>
    </ul>
    <button type="button" @click="cart.addItem('p1', 1)">Add p1 from the app</button>
  </div>
</template>
