// State and actions › Run your code on a click (Vue tab, src/shop-ui.ts), verbatim. Imports ADDED.
import { z } from "zod"; // ADDED
import { createGenerativeUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED
import ProductCard from "./components/ProductCard.vue"; // ADDED: the card of the page's next snippet

export const shopUI = createGenerativeUI({
  id: "acme/shop@1",
  functions: {
    addToCart: {
      description: "Add a product to the cart",
      parameters: z.object({ productId: z.string(), quantity: z.number().default(1) }),
    },
  },
  components: {
    ProductCard: {
      component: ProductCard,
      props: z.object({ productId: z.string(), name: z.string() }),
      events: { onAddToCart: {} },
    },
  },
});
