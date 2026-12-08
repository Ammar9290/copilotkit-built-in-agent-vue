// Standard catalog › Add your own components (Vue tab), verbatim. `ProductCard` and `productSchema` are
// never defined on the page: both are ADDED stand-ins.
import { ProductCard, productSchema } from "./extends-stand-ins"; // ADDED
import { createGenerativeUI, standardUI } from "@copilotkit/vue/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/app@1",
  extends: [standardUI],
  components: {
    ProductCard: { component: ProductCard, props: productSchema },
  },
});
