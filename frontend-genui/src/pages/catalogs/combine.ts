// Catalogs › Combine catalogs (Vue tab), verbatim. The snippet uses `cartUI`, `Hero` and `z` without
// defining or importing them: those three lines are ADDED.
import { z } from "zod"; // ADDED
import { cartUI, Hero } from "../../subpages/stand-ins"; // ADDED: stand-ins, never defined on the page
import { createGenerativeUI, standardUI } from "@copilotkit/vue/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/app@1",
  extends: [standardUI, cartUI],
  components: { Hero: { component: Hero, props: z.object({ title: z.string() }) } },
});
