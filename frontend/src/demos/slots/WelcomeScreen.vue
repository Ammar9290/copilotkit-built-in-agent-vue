<script setup lang="ts">
// Slots › Welcome screen slot (doc file: SupportChat.vue).
import { CopilotChat } from "@copilotkit/vue/v2";
</script>

<template>
  <CopilotChat>
    <template #welcome-screen="{ onSubmitMessage }">
      <section class="welcome-card">
        <h2>How can we help?</h2>
        <button type="button" @click="onSubmitMessage('Show my open tickets')">
          Show my open tickets
        </button>
      </section>
    </template>
  </CopilotChat>
</template>

<style scoped>
.welcome-card {
  margin: auto;
  display: grid;
  gap: 0.75rem;
  place-items: center;
  padding: 2rem;
  border: 1px dashed #94a3b8;
  border-radius: 1rem;
}
.welcome-card button {
  border-radius: 9999px;
  background: #4f46e5;
  color: white;
  padding: 0.5rem 1rem;
}
</style>
