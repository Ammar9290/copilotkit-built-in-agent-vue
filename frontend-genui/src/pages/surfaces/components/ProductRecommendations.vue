<!-- Surfaces › One target for each item (Vue tab), verbatim. The page gives the file no name. -->
<script setup lang="ts">
import { computed } from "vue";
import { GenerativeUISurface } from "@copilotkit/vue/v2/generative-ui";
import type { Product } from "../product";

const props = defineProps<{ product: Product }>();
const description = computed(
  () =>
    `The "You might also like" row under ${props.product.name}. Show related products here. Never include ${props.product.name} itself.`,
);
</script>

<template>
  <GenerativeUISurface :id="`recommendations-${product.id}`" :description="description" />
</template>
