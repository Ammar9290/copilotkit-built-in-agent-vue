/**
 * ADDED (harness, 2026-12-08) — NOT from the docs.
 *
 * The Components and surfaces sub-pages run in this app next to the main page. Each sub-page (and each
 * variant of one) mounts its own CopilotKitProvider; src/main.ts picks the root component from the URL
 * path, so the main page at "/" is unchanged and the variant links are full page loads.
 *
 *   /                                       the main page (src/App.vue, unchanged)
 *   /<sub>[/<variant>]                      a sub-page (src/pages/<sub>/...)
 *   /generative-ui/components/<sub>/demo-chat[/<variant>]   the same, the recorder's demo URL shape
 */
import type { Component } from "vue";

/**
 * Harness glue: the sub-pages' runtime. The pages write `runtime-url="/api/copilotkit"` (a same-origin
 * route). This Vite app has no server route, so vite.config.ts proxies `/api/copilotkit*` to this repo's
 * own runtime (backend/server.ts :8480, the Vue quickstart's BuiltInAgent) and the published lines stay
 * as they are. React precedent: built-in-agent/react serves these sub-pages from its own runtime route.
 */
export const GENUI_RUNTIME = "http://localhost:8480";

export interface Variant {
  id: string;
  label: string;
  note: string;
  load: () => Promise<{ default: Component }>;
}

export interface Subpage {
  id: string;
  title: string;
  variants: Variant[];
}

/** `/<sub>/<variant>` or `/generative-ui/components/<sub>/demo-chat/<variant>` -> [sub, variant]. */
export function parsePath(pathname: string): [string | undefined, string | undefined] {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "generative-ui" && parts[1] === "components") parts.splice(0, 2);
  const sub = parts.shift();
  if (parts[0] === "demo-chat" || parts[0] === "demo") parts.shift();
  return [sub, parts[0]];
}

export const SUBPAGES: Subpage[] = [
  {
    id: "surfaces",
    title: "Surfaces",
    variants: [
      { id: "targets", label: "Page targets", note: "featured (shopUI, ProductGrid/ProductCard only, default slot = the app's row) · recommendations-<id> · sidebar-notes (no auto-scroll). Provider: errorBoundary RetryFallback + onError.", load: () => import("../pages/surfaces/SurfacesDemo.vue") },
    ],
  },
  {
    id: "catalogs",
    title: "Catalogs",
    variants: [
      { id: "shop", label: "shopUI", note: "Create a catalog: ProductGrid + ProductCard only.", load: () => import("../pages/catalogs/demos/ShopDemo.vue") },
      { id: "combine", label: "appUI (extends)", note: "Combine catalogs: standardUI + cartUI (stand-in) + Hero (stand-in).", load: () => import("../pages/catalogs/demos/CombineDemo.vue") },
      { id: "schemas", label: "zod vs Valibot", note: "Pick a schema library: one component per library, same props.", load: () => import("../pages/catalogs/demos/SchemasDemo.vue") },
      { id: "export", label: "exportA2UICatalog", note: "Export the catalog: the A2UI 1.0 catalog definition JSON, computed in the browser.", load: () => import("../pages/catalogs/ExportView.vue") },
    ],
  },
  {
    id: "standard-catalog",
    title: "Standard catalog",
    variants: [
      { id: "standard", label: "standardUI", note: "Use it as it is: :generativeUI=\"{ ui: standardUI }\" (chart and map plugins in main.ts).", load: () => import("../pages/standard-catalog/demos/StandardDemo.vue") },
      { id: "extends", label: "extends (ProductCard)", note: "Add your own components: standardUI + ProductCard (stand-in component, stand-in productSchema).", load: () => import("../pages/standard-catalog/demos/ExtendsDemo.vue") },
      { id: "omit", label: "omit Map/Video/HtmlView", note: "Drop components: the agent does not see Map, Video or HtmlView.", load: () => import("../pages/standard-catalog/demos/OmitDemo.vue") },
      { id: "overrides", label: "overrides Card", note: "Replace a component: Card renders with MyCard (rounded-2xl border p-6 shadow-sm).", load: () => import("../pages/standard-catalog/demos/OverridesDemo.vue") },
    ],
  },
  {
    id: "state-and-actions",
    title: "State and actions",
    variants: [
      { id: "state", label: "App state (bind)", note: "Show live app state: ProductCard.inCart is bound to the cart (useGenerativeUIState). Add p1 from the app and watch the card.", load: () => import("../pages/state-and-actions/demos/StateDemo.vue") },
      { id: "functions", label: "Functions (addToCart)", note: "Run your code on a click: Add to cart calls addToCart (useGenerativeUIFunction); the cart changes with no message to the agent.", load: () => import("../pages/state-and-actions/demos/FunctionsDemo.vue") },
      { id: "event", label: "Event to the agent (onChoose)", note: "Send a click to the agent: Choose becomes a visible user message and the agent answers it.", load: () => import("../pages/state-and-actions/demos/EventDemo.vue") },
      { id: "writable", label: "Writable (CheckoutForm)", note: "Keep what the user types: CheckoutForm.email is a v-model (defineModel).", load: () => import("../pages/state-and-actions/demos/WritableDemo.vue") },
    ],
  },
  {
    id: "theming",
    title: "Theming",
    variants: [
      { id: "brand", label: "theme option", note: "Accent #d97706, Inter, radius-md 10px: the provider as published.", load: () => import("../pages/theming/demos/BrandDemo.vue") },
      { id: "typed", label: "GenerativeUITheme file", note: "theme.ts: only the accent, typed with GenerativeUITheme.", load: () => import("../pages/theming/demos/TypedDemo.vue") },
      { id: "dark", label: "Dark mode + per-mode colors", note: "Colors for each mode: accent everywhere, panel/surface replaced only in dark. Toggle the checkbox.", load: () => import("../pages/theming/demos/DarkDemo.vue") },
      { id: "map", label: "mapStyle", note: "The map: a MapLibre style per mode. The published URLs are placeholders (tiles.example.com) and will not load.", load: () => import("../pages/theming/demos/MapDemo.vue") },
      { id: "css", label: "CSS variables", note: "No theme option: the accent comes from theming.css on .a2ui-surface.", load: () => import("../pages/theming/demos/CssDemo.vue") },
    ],
  },
  {
    id: "transports",
    title: "Transports",
    variants: [
      { id: "tool", label: "Tool (default)", note: "The agent calls render_ui; the runtime checks each operation while it streams.", load: () => import("../pages/transports/ToolTransport.vue") },
      { id: "markdown", label: "Markdown", note: "No render_ui tool: the agent writes ```a2ui blocks in its reply and the chat renders them.", load: () => import("../pages/transports/MarkdownTransport.vue") },
      { id: "agent-ids", label: 'agentIds: ["shop"]', note: "Only agent 'shop' gets generative UI. This chat talks to 'default', so it gets no catalog, guide or render_ui.", load: () => import("../pages/transports/OnlySomeAgents.vue") },
      { id: "runtime-true", label: "Runtime generativeUI: true", note: "Same tool-transport provider, against a runtime that adds render_ui to every run (/api/copilotkit-genui-transports).", load: () => import("../pages/transports/RuntimeTrue.vue") },
    ],
  },
  {
    id: "markdown-mode",
    title: "Markdown mode",
    variants: [
      { id: "chat", label: "Turn it on", note: "transport: 'markdown': the agent writes ```a2ui blocks in its reply; the chat renders each as a surface.", load: () => import("../pages/markdown-mode/demos/ChatDemo.vue") },
      { id: "target", label: "Page target", note: "A block with target=featured renders in <GenerativeUISurface id=\"featured\"> on the page.", load: () => import("../pages/markdown-mode/demos/TargetDemo.vue") },
      { id: "own-prompt", label: "sendContext: false", note: "Build your own prompt: no context entries are sent; the built-in agent then gets no catalog or guide.", load: () => import("../pages/markdown-mode/demos/OwnPromptDemo.vue") },
    ],
  },
  {
    id: "from-a2ui",
    title: "Adopt from A2UI",
    variants: [
      { id: "after", label: "After: :generativeUI=\"{ ui: appUI }\"", note: "The converted flights catalog: standardUI + Airport + Arrow (stand-in components).", load: () => import("../pages/from-a2ui/AfterDemo.vue") },
    ],
  },
];
