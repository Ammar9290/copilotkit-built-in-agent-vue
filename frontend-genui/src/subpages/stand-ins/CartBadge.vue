<script setup lang="ts">
// ADDED: a component for the stand-in `cartUI`.
defineProps<{ count: number }>();
</script>

<template><span data-testid="cart-badge" class="harness-badge">Cart: {{ count }}</span></template>
