<!-- ADDED (harness): Markdown mode › Where the UI renders: "On the page. A block with a target,
     ```a2ui target=featured, renders in <GenerativeUISurface id="featured">". The page prints no code
     for it; this variant mounts that element next to the chat, inside the page's App.vue. -->
<script setup lang="ts">
import { GenerativeUISurface } from "@copilotkit/vue/v2/generative-ui";
import PageWithChat from "../../../subpages/PageWithChat.vue";
import App from "../App.vue";
</script>

<template>
  <App>
    <PageWithChat>
      <section>
        <h2>Target <code>featured</code></h2>
        <GenerativeUISurface id="featured" description="The featured area of the page." />
      </section>
    </PageWithChat>
  </App>
</template>
