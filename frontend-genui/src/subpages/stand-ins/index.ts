/**
 * ADDED (harness) — stand-ins, NOT from the docs.
 *
 * The Components and surfaces sub-pages publish fragments that use app pieces they never define
 * (`Product`, `useCartStore`, `cartUI`, `Hero`, `Panel`, `productSchema`, the
 * `ProductCard` of some catalogs, `Airport`, `Arrow`). Each one here is the smallest thing that lets the
 * published snippet run. Every use site imports from this folder, so doc code and harness code can be
 * told apart by the import alone. (React precedent: built-in-agent/react
 * frontend/src/app/generative-ui/components/_shared/stand-ins.tsx.)
 */
import { reactive } from "vue";
import { z } from "zod";
import { createGenerativeUI } from "@copilotkit/vue/v2/generative-ui";
import CartBadge from "./CartBadge.vue";

export { default as CartView } from "./CartView.vue";
export { default as Hero } from "./Hero.vue";
export { default as Panel } from "./Panel.vue";
export { default as StandInProductCard } from "./StandInProductCard.vue";
export { default as Airport } from "./Airport.vue";
export { default as Arrow } from "./Arrow.vue";
export { default as PlanCard } from "./PlanCard.vue";

/** Stand-in: `Product` (`../product`) is used by Surfaces but never shown. */
export interface Product {
  id: string;
  name: string;
  price: number;
}

/** Stand-in: sample data for the page's own product row. */
export const PRODUCTS: Product[] = [
  { id: "p1", name: "Trail Runner", price: 120 },
  { id: "p2", name: "City Sneaker", price: 85 },
  { id: "p3", name: "Track Spike", price: 140 },
];

/** Stand-in: `useCartStore` (`./cart-store`) is used by State and actions but never shown. */
const cart = reactive({
  items: [] as { productId: string; quantity: number }[],
  addItem(productId: string, quantity: number) {
    const found = cart.items.find((i) => i.productId === productId);
    if (found) found.quantity += quantity;
    else cart.items.push({ productId, quantity });
  },
});
export function useCartStore() {
  return cart;
}

/** Stand-in: `cartUI` is used by Catalogs › Combine catalogs but never defined. */
export const cartUI = createGenerativeUI({
  id: "acme/cart@1",
  components: {
    CartBadge: {
      component: CartBadge,
      description: "A small badge with the number of items in the cart.",
      props: z.object({ count: z.number() }),
    },
  },
});

/** Stand-in: `productSchema` is used by Standard catalog › Add your own components but never defined. */
export const productSchema = z.object({ name: z.string(), price: z.number() });
