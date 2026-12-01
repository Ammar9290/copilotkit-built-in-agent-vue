<script setup lang="ts">
// Slots › Labels.
// Doc-vs-types: in @copilotkit/vue 1.89.0 and 1.90.0 the `labels` prop is typed as the
// literal default strings ("Type a message...", …), so any custom text fails
// to compile. The `as never` only makes the doc sample compile (README known issues).
import { CopilotChat } from "@copilotkit/vue/v2";
</script>

<template>
  <CopilotChat
    :labels="({
      chatInputPlaceholder: 'Ask your agent anything…',
      welcomeMessageText: 'How can I help you today?',
      chatDisclaimerText: 'AI responses may be inaccurate.',
    }) as never"
  />
</template>
