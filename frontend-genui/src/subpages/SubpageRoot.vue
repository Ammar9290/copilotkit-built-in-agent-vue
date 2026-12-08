<script setup lang="ts">
// ADDED (harness): the root of a sub-page: the variant links over the variant's own demo component.
import { defineAsyncComponent } from "vue";
import type { Subpage, Variant } from "./harness";
import "./harness.css";

const props = defineProps<{ page: Subpage; variant: Variant }>();
const Demo = defineAsyncComponent(props.variant.load);
</script>

<template>
  <div class="harness-shell">
    <nav class="harness-bar" aria-label="Variants">
      <strong>{{ page.title }}</strong>
      <a
        v-for="v in page.variants"
        :key="v.id"
        :href="`/${page.id}/${v.id}`"
        :class="{ active: v.id === variant.id }"
        :data-variant="v.id"
        >{{ v.label }}</a
      >
    </nav>
    <p class="harness-note">{{ variant.note }}</p>
    <div class="harness-fill"><Demo /></div>
  </div>
</template>
