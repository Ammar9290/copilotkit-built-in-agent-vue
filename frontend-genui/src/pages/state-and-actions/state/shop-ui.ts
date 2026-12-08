// State and actions › Show live app state (Vue tab, src/shop-ui.ts), verbatim. The snippet has no
// imports, and its `ProductCard` SFC is never shown (only its defineProps line): the imports and a
// stand-in card are ADDED.
import { z } from "zod"; // ADDED
import { createGenerativeUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED
import { StandInProductCard as ProductCard } from "../../../subpages/stand-ins"; // ADDED: stand-in

const cartSchema = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number() })),
});

export const shopUI = createGenerativeUI({
  id: "acme/shop@1",
  state: { cart: cartSchema },
  components: {
    ProductCard: {
      component: ProductCard,
      props: z.object({ productId: z.string(), name: z.string(), inCart: z.number() }),
      bind: {
        inCart: (state, { productId }) =>
          state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0,
      },
    },
  },
});
