// Standard catalog › Drop components (all tabs), verbatim. The import line is ADDED.
import { createGenerativeUI, standardUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED

export const appUI = createGenerativeUI({
  id: "acme/app@1",
  extends: [standardUI.omit(["Map", "Video", "HtmlView"])],
  components: {},
});
