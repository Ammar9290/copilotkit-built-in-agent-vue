<!-- State and actions › Show live app state (Vue tab), verbatim. The page gives the file no name. -->
<script setup lang="ts">
import { useGenerativeUIState } from "@copilotkit/vue/v2/generative-ui";
import { useCartStore } from "./cart-store";
import { shopUI } from "./shop-ui";

const cart = useCartStore();
useGenerativeUIState(shopUI, "cart", () => ({ items: cart.items }));
</script>
