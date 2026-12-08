<script setup lang="ts">
// ADDED: stand-in for `Panel` (Catalogs › Positional parameter order), never defined on the page.
defineProps<{ title: string; color?: string }>();
</script>

<template>
  <section class="harness-tile" :style="{ borderColor: color }"><h3>{{ title }}</h3><slot name="children" /></section>
</template>
