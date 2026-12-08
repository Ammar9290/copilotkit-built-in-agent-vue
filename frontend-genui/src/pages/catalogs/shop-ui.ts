import { z } from "zod";
import { createGenerativeUI } from "@copilotkit/vue/v2/generative-ui";
import ProductCard from "./components/ProductCard.vue";
import ProductGrid from "./components/ProductGrid.vue";

export const shopUI = createGenerativeUI({
  id: "acme/shop@1",
  components: {
    ProductGrid: {
      component: ProductGrid,
      description: "A grid of products. Put the ids of ProductCard components in children.",
      props: z.object({ title: z.string().optional() }),
      slots: { children: "multiple" },
    },
    ProductCard: {
      component: ProductCard,
      description: "One product. Copy every value from a product of a tool result.",
      props: z.object({ name: z.string(), price: z.number(), imageUrl: z.string() }),
    },
  },
});

/*
 * Catalogs › Type your components (Vue tab), quoted, not compiled: the page's own comment says the
 * `props.color` line is a type error, which is what the snippet shows.
 *
 * import { h } from "vue";
 * import type { GenerativeUIComponentProps } from "@copilotkit/vue/v2/generative-ui";
 *
 * function ProductCard(props: GenerativeUIComponentProps<typeof shopUI, "ProductCard">) {
 *   props.price; // number
 *   props.color; // type error: not a prop of ProductCard
 *   return h("article", props.name);
 * }
 */
