<script setup lang="ts">
// Components as Tools (doc file: src/components/WeatherCard.vue). The class
// and data-testid are added; the props are the doc's.
defineProps<{ city: string; temperature: number; condition: string }>();
</script>

<template>
  <article class="weather-card" data-testid="weather-card">
    <strong>{{ city }}</strong>
    <p>{{ temperature }}° · {{ condition }}</p>
  </article>
</template>

<style scoped>
.weather-card {
  margin: 0.5rem 0;
  max-width: 18rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, #38bdf8, #6366f1);
  color: white;
  padding: 0.75rem 1rem;
}
</style>
