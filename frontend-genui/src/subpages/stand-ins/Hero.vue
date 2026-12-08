<script setup lang="ts">
// ADDED: stand-in for `Hero` (Catalogs › Combine catalogs), never defined on the page.
defineProps<{ title: string }>();
</script>

<template><h2 class="harness-hero">{{ title }}</h2></template>
