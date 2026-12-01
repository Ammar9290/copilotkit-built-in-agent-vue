<script setup lang="ts">
// Slots › Disclaimer slot. The doc shows only the template.
import { CopilotChat, CopilotChatInput } from "@copilotkit/vue/v2";
</script>

<template>
  <CopilotChat>
    <template #input="inputProps">
      <CopilotChatInput
        v-bind="inputProps"
        :mode="inputProps.inputMode"
        :tools-menu="inputProps.inputToolsMenu"
        :show-disclaimer="true"
      >
        <template #disclaimer>
          <p class="support-disclaimer">Responses may be inaccurate.</p>
        </template>
      </CopilotChatInput>
    </template>
  </CopilotChat>
</template>

<style scoped>
.support-disclaimer {
  text-align: center;
  font-size: 0.75rem;
  color: #b45309;
}
</style>
