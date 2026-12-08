<!-- ADDED (harness): the page's state component (CartState) inside the provider, the app's cart
     (stand-in view) and the chat. The page shows no provider for this shopUI. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import PageWithChat from "../../../subpages/PageWithChat.vue";
import { CartView } from "../../../subpages/stand-ins";
import CartState from "../state/CartState.vue";
import { shopUI } from "../state/shop-ui";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: shopUI }">
    <CartState />
    <PageWithChat><CartView /></PageWithChat>
  </CopilotKitProvider>
</template>
