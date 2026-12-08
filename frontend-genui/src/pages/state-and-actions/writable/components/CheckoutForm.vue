<script setup lang="ts">
const email = defineModel<string>("email");
</script>

<template>
  <input v-model="email" />
</template>
