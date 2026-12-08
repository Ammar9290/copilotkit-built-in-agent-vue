<!--
  ADDED (harness): a "dark" class switch for the Dark mode variants. The page's own way is the
  index.html <head> script (Theming › Dark mode, Vue tab), which follows the system setting; it is not
  added to index.html because it would change the main page too. The page's rule is the same: the
  standard components turn dark when an ancestor has the `dark` class.
-->
<script setup lang="ts">
import { ref } from "vue";
const dark = ref(false);
</script>

<template>
  <div class="harness-dark" :class="{ dark }" style="height: 100%">
    <label class="harness-toggle"><input v-model="dark" type="checkbox" data-testid="dark-toggle" /> dark class</label>
    <div style="flex: 1; min-height: 0"><slot /></div>
  </div>
</template>
