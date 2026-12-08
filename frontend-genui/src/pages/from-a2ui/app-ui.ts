// Adopt from A2UI › Convert a custom catalog, "After" (Vue tab), verbatim. The snippet uses `z`,
// `Airport` and `Arrow` without importing or defining them: those lines are ADDED.
import { z } from "zod"; // ADDED
import { Airport, Arrow } from "../../subpages/stand-ins"; // ADDED: stand-ins, never defined on the page
import {
  createGenerativeUI,
  standardUI,
} from "@copilotkit/vue/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/flights@1",
  extends: [standardUI],
  components: {
    Airport: {
      component: Airport,
      description: "An airport by IATA code, with its city under it.",
      props: z.object({ code: z.string(), city: z.string() }),
    },
    Arrow: { component: Arrow, description: "An arrow between two airports." },
  },
});
