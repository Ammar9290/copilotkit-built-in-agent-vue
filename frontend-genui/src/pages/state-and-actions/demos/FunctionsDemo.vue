<!-- ADDED (harness): the page's function component (CartActions) inside the provider, the app's cart
     (stand-in view) and the chat. The page shows no provider for this shopUI. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import PageWithChat from "../../../subpages/PageWithChat.vue";
import { CartView } from "../../../subpages/stand-ins";
import CartActions from "../functions/CartActions.vue";
import { shopUI } from "../functions/shop-ui";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: shopUI }">
    <CartActions />
    <PageWithChat><CartView /></PageWithChat>
  </CopilotKitProvider>
</template>
