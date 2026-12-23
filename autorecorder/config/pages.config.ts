/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ADAPT THIS FILE — 3 of 3
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * One entry per doc page, in the order the doc nav lists them.
 *
 * Entries are deliberately short. `docUrl`, `demoUrl` and the output filename
 * are derived from `project.config.ts` plus the fields below, so no entry can
 * point at the wrong framework's docs and filenames stay in nav order without
 * anyone numbering them by hand.
 *
 * ── Where this list came from ──────────────────────────────────────────────
 * `frontend/src/lib/nav-config.ts`, the Vue app's single source of truth for
 * route → doc page, synced to https://docs.copilotkit.ai/vue/built-in-agent on
 * 2026-11-20. Every route with `hasDemo: true` is registered here, in nav
 * order: 22 pages. Sidebar items whose URL redirects to the Vue root (CSS
 * Customization, Multimodal Attachments, Voice, Generative UI Overview, A2UI
 * and its two schema pages, Authentication) have no demo and are absent, as
 * are the reference pages. `npm run coverage` fails if a `hasDemo` route is
 * missing from here or out of order.
 *
 * `docPath` is relative to `PROJECT.docBaseUrl`
 * (https://docs.copilotkit.ai/vue/built-in-agent); `route` mirrors the app's
 * URL, and its demo lives at `frontend/src/routes/<route>/demo-chat/DemoChat.vue`.
 * Two routes differ from their doc path: Threads (`threads/drawer`,
 * `threads/headless`) and the Built-in Agent pages (`built-in-agent/...`).
 *
 * ── The line ranges ────────────────────────────────────────────────────────
 * Resolved from code text by `span()` (see `anchors.ts`) so they follow the
 * code when a file is edited. `npm run doctor` checks every range.
 *
 * ── Known core gap ─────────────────────────────────────────────────────────
 * `core/ide/generator.ts` preloads Shiki grammars for tsx/ts/js/json/python/
 * markdown only, so `.vue` files appear in the simulated IDE as plain
 * (unhighlighted) text. The fix is one grammar in frozen `core/` and is
 * reported in the README rather than made here.
 */

import { definePages, type IdeTabConfig, type PageDefinition } from '../core/types';
import { span } from './anchors';

/** First tab becomes `ideFile`, the rest `extraTabs`. */
function ide(main: IdeTabConfig, ...extra: IdeTabConfig[]) {
  return {
    ideFile: main.filePath,
    startLine: main.startLine,
    endLine: main.endLine,
    ...(extra.length ? { extraTabs: extra } : {}),
  };
}

const ROUTES = 'frontend/src/routes';
const DEMOS = 'frontend/src/demos';
const demo = (route: string) => `${ROUTES}/${route}/demo-chat/DemoChat.vue`;
const SERVER = 'backend/server.ts';
const A = 'backend/agents';

/** The template block of a Vue SFC — what the page renders. */
const template = (file: string) => span(file, '<template>', /^<\/template>/);
/** The script-setup block of a Vue SFC — what the page wires up. */
const script = (file: string) => span(file, '<script setup', '</script>');

/**
 * Every recording ends on the dependency list, so a clip always shows which
 * @copilotkit/vue and @ag-ui versions it worked against. Quickstart opens on
 * it instead (ADAPT.md: the quickstart leads with the dependency manifest).
 */
const PACKAGE_JSON = 'frontend/package.json';
const PACKAGE_JSON_TAB = span(PACKAGE_JSON, '"dependencies": {');

function withPackageJson(defs: PageDefinition[]): PageDefinition[] {
  return defs.map((def) => {
    const alreadyShown =
      def.ideFile === PACKAGE_JSON || (def.extraTabs ?? []).some((tab) => tab.filePath === PACKAGE_JSON);
    if (alreadyShown) return def;
    return { ...def, extraTabs: [...(def.extraTabs ?? []), PACKAGE_JSON_TAB] };
  });
}

const PAGE_DEFS: PageDefinition[] = [
  // ── Getting Started ───────────────────────────────────────────────────────
  {
    id: 'quickstart',
    name: 'Getting Started - Quickstart',
    videoName: 'Quickstart',
    docPath: '',
    route: 'quickstart',
    ...ide(
      PACKAGE_JSON_TAB,
      template(`${DEMOS}/quickstart/App.vue`),
      span(`${A}/basics.ts`, 'default: new BuiltInAgent(', 4),
      span(SERVER, '["/api/copilotkit", createCopilotNodeListener'),
    ),
    prompt: 'Can you tell me a joke?',
    waitAfterPromptMs: 4000,
  },

  // ── Basics ───────────────────────────────────────────────────────────────
  {
    id: 'prebuilt-components',
    name: 'Basics - Prebuilt Components',
    videoName: 'PrebuiltComponents',
    docPath: 'prebuilt-components',
    route: 'prebuilt-components',
    ...ide(template(demo('prebuilt-components')), script(`${DEMOS}/prebuilt/Suggestions.vue`)),
    prompt: 'Can you tell me a joke?',
    prompts: ['Can you tell me a joke?', 'Now give me one fun fact about the ocean.', 'And one short travel tip, please.'],
    waitAfterPromptMs: 2500,
  },
  {
    id: 'custom-look-and-feel-slots',
    name: 'Basics - Slots (Subcomponents)',
    videoName: 'Slots',
    docPath: 'custom-look-and-feel/slots',
    route: 'custom-look-and-feel/slots',
    ...ide(
      template(`${DEMOS}/slots/AssistantMessage.vue`),
      template(`${DEMOS}/slots/Disclaimer.vue`),
      template(`${DEMOS}/slots/ThreeLevels.vue`),
    ),
    prompt: 'Can you tell me a joke?',
    prompts: [
      'Can you tell me a joke?',
      'Give me one fun fact about Vue.',
      'Say hello in exactly five words.',
      'Name one benefit of scoped slots.',
      'What is a composable, in one sentence?',
      'Name a Vue lifecycle hook.',
    ],
    waitAfterPromptMs: 2000,
  },
  {
    id: 'custom-look-and-feel-headless-ui',
    name: 'Basics - Headless UI',
    videoName: 'HeadlessUI',
    docPath: 'custom-look-and-feel/headless-ui',
    route: 'custom-look-and-feel/headless-ui',
    ...ide(script(`${DEMOS}/headless/HeadlessChat.vue`), template(`${DEMOS}/headless/RenderedMessages.vue`)),
    prompt: 'Say hello in five words.',
    prompts: ['Say hello in five words.', 'Now name two Vue composables, as a short markdown list.'],
    waitAfterPromptMs: 3000,
  },
  {
    id: 'threads-drawer',
    name: 'Basics - Threads Drawer',
    videoName: 'ThreadsDrawer',
    docPath: 'prebuilt-components/copilot-threads-drawer',
    route: 'threads/drawer',
    ...ide(template(demo('threads/drawer')), script(`${DEMOS}/threads/NewConversationButton.vue`)),
    prompt: 'Hello, I need help with my order.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'threads-headless',
    name: 'Basics - Headless Threads',
    videoName: 'HeadlessThreads',
    docPath: 'headless-threads',
    route: 'threads/headless',
    ...ide(script(`${DEMOS}/threads/ThreadSidebar.vue`), template(`${DEMOS}/threads/ThreadSidebar.vue`)),
    prompt: 'Say hello in five words.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'frontend-tools',
    name: 'Basics - Frontend Tools',
    videoName: 'FrontendTools',
    docPath: 'frontend-tools',
    route: 'frontend-tools',
    ...ide(script(`${DEMOS}/frontend-tools/DashboardAgent.vue`)),
    prompt: 'Show only sev1 incidents.',
    prompts: ['Show only sev1 incidents.', 'Now show all incidents again.'],
    waitAfterPromptMs: 2500,
  },

  // ── Generative UI ────────────────────────────────────────────────────────
  {
    id: 'generative-ui-tool-based',
    name: 'Generative UI - Components as Tools',
    videoName: 'ComponentsAsTools',
    docPath: 'generative-ui/tool-based',
    route: 'generative-ui/tool-based',
    ...ide(script(`${DEMOS}/tool-based/AgentExperience.vue`), script(`${DEMOS}/tool-based/WeatherCard.vue`)),
    prompt: 'What is the weather in Paris? Show it with the weather card.',
    prompts: ['What is the weather in Paris? Show it with the weather card.', 'Show a weather card for Paris: 18 degrees, sunny.'],
    waitAfterPromptMs: 3000,
  },
  {
    id: 'generative-ui-tool-rendering',
    name: 'Generative UI - Tool Call Rendering',
    videoName: 'ToolCallRendering',
    docPath: 'generative-ui/tool-rendering',
    route: 'generative-ui/tool-rendering',
    ...ide(
      script(`${DEMOS}/tool-rendering/PerToolRendering.vue`),
      span(`${A}/generative-ui.ts`, 'export const weatherTool = toolDefinition({', /^\}\)\);/),
      span(`${A}/generative-ui.ts`, '"tool-rendering-harness": new BuiltInAgent('),
    ),
    prompt: 'What is the weather in Paris? Use your weather tool.',
    prompts: [
      'What is the weather in Paris? Use your weather tool.',
      'What is the weather in Rome? Use your weather tool.',
      'What is the air quality in Rome? Use your tool.',
      'What is the weather in Oslo? Use your get_weather tool.',
    ],
    waitAfterPromptMs: 2500,
  },

  // ── Interactivity ────────────────────────────────────────────────────────
  {
    id: 'shared-state',
    name: 'Interactivity - Shared State',
    videoName: 'SharedState',
    docPath: 'shared-state',
    route: 'shared-state',
    ...ide(script(`${DEMOS}/shared-state/SharedWorkspace.vue`), span(`${A}/basics.ts`, 'workspace: new BuiltInAgent(')),
    prompt: 'Add two notes to the workspace: "buy milk" and "call Sam".',
    prompts: ['Add two notes to the workspace: "buy milk" and "call Sam".', 'What tone preference is set in the workspace state?'],
    waitAfterPromptMs: 3000,
  },
  {
    id: 'shared-state-agent-readonly',
    name: 'Interactivity - Agent Read-Only Context',
    videoName: 'AgentReadOnlyContext',
    docPath: 'shared-state/agent-readonly',
    route: 'shared-state/agent-readonly',
    ...ide(script(`${DEMOS}/readonly/WorkspaceContext.vue`)),
    prompt: 'Which workspace is active?',
    waitAfterPromptMs: 3000,
  },
  // ADDED: 2026-12-02, tracked page; built 2026-12-07 from the live Vue page.
  {
    id: 'shared-state-rendering-in-app',
    name: 'Interactivity - Render agent state in your app',
    videoName: 'Renderagentstateinyourapp',
    docPath: 'shared-state/rendering-in-app',
    route: 'shared-state/rendering-in-app',
    ...ide(script(`${DEMOS}/rendering-in-app/Canvas.vue`), template(`${DEMOS}/rendering-in-app/Canvas.vue`), template(demo('shared-state/rendering-in-app'))),
    prompt: 'Mark the prototype item as done.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'human-in-the-loop',
    name: 'Interactivity - HITL Overview',
    videoName: 'HITL',
    docPath: 'human-in-the-loop',
    route: 'human-in-the-loop',
    ...ide(script(`${DEMOS}/hitl/MeetingApproval.vue`), template(`${DEMOS}/hitl/TimePickerCard.vue`)),
    prompt: 'Schedule a meeting with Alex about the Q3 roadmap.',
    waitAfterPromptMs: 3000,
  },
  // ADDED: 2026-12-02, tracked page; built 2026-12-07 from the live Vue page.
  {
    id: 'governed-actions',
    name: 'Interactivity - Governed Action Approval UI',
    videoName: 'GovernedActionApprovalUI',
    docPath: 'human-in-the-loop/governed-actions',
    route: 'human-in-the-loop/governed-actions',
    ...ide(script(`${DEMOS}/governed-actions/GovernedActionTool.vue`), script(`${DEMOS}/governed-actions/GovernedActionCard.vue`), script(`${DEMOS}/governed-actions/GovernedActionApproval.vue`)),
    prompt: 'Send an email to alex@example.com saying the Q3 report is ready. Ask for my approval with approve_governed_action first (verdict require_approval).',
    waitAfterPromptMs: 3000,
  },


  // ── Agent capabilities ───────────────────────────────────────────────────
  {
    id: 'built-in-agent-server-tools',
    name: 'Agent capabilities - Server Tools',
    videoName: 'ServerTools',
    docPath: 'server-tools',
    route: 'built-in-agent/server-tools',
    ...ide(
      span(`${A}/server-tools.ts`, 'const getWeather = defineTool({'),
      span(`${A}/server-tools.ts`, 'export function serverToolAgents()'),
      script(`${DEMOS}/server-tools/FrontendGetWeather.vue`),
    ),
    prompt: 'What is the weather in Paris?',
    prompts: [
      'What is the weather in Paris?',
      "Search the docs for 'billing', then create a high priority ticket titled 'Billing broken' describing it.",
      'Look up the user bob@example.com.',
      'Call getCircular and tell me exactly what it returned.',
    ],
    waitAfterPromptMs: 2500,
  },
  {
    id: 'built-in-agent-mcp-servers',
    name: 'Agent capabilities - MCP Servers',
    videoName: 'MCPServers',
    docPath: 'mcp-servers',
    route: 'built-in-agent/mcp-servers',
    ...ide(span(`${A}/mcp.ts`, 'export function mcpAgents('), span(`${A}/mcp.ts`, 'const provider = {')),
    prompt: 'Call the production search tool for "pricing", then call getUser.',
    prompts: [
      'Call the production search tool for "pricing", then call getUser.',
      'Search for "pricing" with your search tool.',
      'List every tool name you have, exactly as you see them.',
    ],
    waitAfterPromptMs: 2500,
  },
  {
    id: 'built-in-agent-model-selection',
    name: 'Agent capabilities - Model Selection',
    videoName: 'ModelSelection',
    docPath: 'model-selection',
    route: 'built-in-agent/model-selection',
    ...ide(span(`${A}/models.ts`, 'export const MODEL_AGENTS'), template(`${DEMOS}/model-selection/OverrideProvider.vue`)),
    prompt: 'Which company trained you? Answer in one short sentence.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'built-in-agent-advanced-configuration',
    name: 'Agent capabilities - Advanced Configuration',
    videoName: 'AdvancedConfiguration',
    docPath: 'advanced-configuration',
    route: 'built-in-agent/advanced-configuration',
    ...ide(
      span(`${A}/models.ts`, 'export const ADVANCED_AGENTS'),
      span(`${A}/models.ts`, '"adv-url-download-factory": {'), // CHANGED: 2026-12-02 factory downloader sample
      script(`${DEMOS}/advanced/ForwardingControls.vue`),
    ),
    prompt: 'Say hello.',
    prompts: [
      'Say hello.',
      'Who do you work for?',
      'Write exactly this text and nothing else: alpha beta END gamma delta',
      'Tell me your name and the rule you were given.',
    ],
    waitAfterPromptMs: 2500,
  },
  {
    id: 'multi-agent-subagents',
    name: 'Agent capabilities - Sub-agents',
    videoName: 'SubAgents',
    docPath: 'multi-agent/subagents',
    route: 'multi-agent/subagents',
    ...ide(
      span(`${A}/subagents.ts`, 'export function buildSubagentTools('),
      span(`${A}/subagents.ts`, 'export function subagentAgents()'),
      script(`${DEMOS}/subagents/DelegationLog.vue`),
    ),
    prompt: 'Write a short paragraph about why Vue composables are useful.',
    waitAfterPromptMs: 3000,
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces is in the React sidebar; its Vue tab
  // runs as its own Vite app in frontend-genui/ (:5181, runtime :8482). The demo route forwards there.
  // docStorage opens the doc on the Vue tab (the docs site keeps the chosen tab in localStorage
  // "frontend_framework").
  {
    id: 'generative-ui-components',
    name: 'Generative UI - Components and surfaces',
    videoName: 'ComponentsAndSurfaces',
    docPath: 'https://docs.copilotkit.ai/generative-ui/components',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components',
    ...ide(
      span('frontend-genui/src/App.vue', '<script setup', /^<\/template>/),
      span('frontend-genui/src/main.ts', 'import { createApp }', 'createApp(App)'),
      span('frontend-genui/server.ts', 'import { createServer }', /^\}\);/),
      span('frontend-genui/package.json', '"dependencies": {'),
    ),
    prompt: 'Compare the Starter, Team, and Enterprise plans in a table',
    waitAfterPromptMs: 4000,
  },
  // ADDED 2026-12-08 (owner's request): the Components and surfaces sub-pages (React sidebar, Vue tab),
  // in frontend-genui/src/subpages/ (Vite :5181, demo URL /generative-ui/components/<sub>/demo-chat).
  // Their runtime is backend/server.ts :8480 via the Vite proxy (frontend-genui/vite.config.ts).
  {
    id: 'generative-ui-components-surfaces',
    name: "Surfaces",
    videoName: "Surfaces",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/surfaces',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/surfaces',
    ...ide(
      span("frontend-genui/src/pages/surfaces/components/FeaturedProducts.vue", "<script setup lang=\"ts\">", 19),
      span("frontend-genui/src/pages/surfaces/components/ProductRecommendations.vue", "<!-- Surfaces \u203a One target for each item (Vue tab), verbatim. The page gives the file no name. -->", 16),
      span("frontend-genui/src/pages/surfaces/Providers.vue", "<!-- Surfaces \u203a When a component fails (Vue tab), verbatim. The page gives the file no name. -->", 20),
      span("frontend-genui/src/pages/surfaces/components/RetryFallback.vue", "<script setup lang=\"ts\">", 9),
      span("frontend-genui/src/pages/surfaces/SurfacesDemo.vue", "<!--", 57),
      span("frontend-genui/src/pages/surfaces/surfaces.css", "/* Surfaces \u203a Scroll to the surface: room above a surface under a sticky header. Verbatim. */", 4),
      span("frontend-genui/src/pages/surfaces/components/ProductRow.vue", "<script setup lang=\"ts\">", 16),
      span("frontend-genui/src/subpages/stand-ins/index.ts", "/**", 64),
    ),
    prompt: "Show three running shoes under $100 in the Featured Products row (make up names, prices and image URLs)",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-catalogs',
    name: "Catalogs",
    videoName: "Catalogs",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/catalogs',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/catalogs',
    ...ide(
      span("frontend-genui/src/pages/catalogs/shop-ui.ts", "import { z } from \"zod\";", 35),
      span("frontend-genui/src/pages/catalogs/components/ProductGrid.vue", "<script setup lang=\"ts\">", 12),
      span("frontend-genui/src/pages/catalogs/components/ProductCard.vue", "<script setup lang=\"ts\">", 11),
      span("frontend-genui/src/pages/catalogs/demos/ShopDemo.vue", "<!-- Catalogs \u203a Create a catalog (Vue tab): the provider line, verbatim; the closing tag and chat are harness. -->", 12),
      span("frontend-genui/src/pages/catalogs/combine.ts", "// Catalogs \u203a Combine catalogs (Vue tab), verbatim. The snippet uses `cartUI`, `Hero` and `z` without", 11),
      span("frontend-genui/src/pages/catalogs/schema-libraries.ts", "/**", 26),
      span("frontend-genui/src/pages/catalogs/ExportView.vue", "<!--", 60),
    ),
    prompt: "Show me three running shoes in a product grid",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-standard-catalog',
    name: "Standard catalog",
    videoName: "Standardcatalog",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/standard-catalog',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/standard-catalog',
    ...ide(
      span("frontend-genui/src/pages/standard-catalog/Providers.vue", "<!-- Standard catalog \u203a What is this? (Vue tab), verbatim. The page gives the file no name. -->", 11),
      span("frontend-genui/src/pages/standard-catalog/extends.ts", "// Standard catalog \u203a Add your own components (Vue tab), verbatim. `ProductCard` and `productSchema` are", 12),
      span("frontend-genui/src/pages/standard-catalog/omit.ts", "// Standard catalog \u203a Drop components (all tabs), verbatim. The import line is ADDED.", 8),
      span("frontend-genui/src/pages/standard-catalog/components/MyCard.vue", "<template>", 6),
      span("frontend-genui/src/pages/standard-catalog/overrides.ts", "import { createGenerativeUI, standardUI } from \"@copilotkit/vue/v2/generative-ui\";", 9),
    ),
    prompt: "Build a pricing configurator: a seats slider, an annual-billing checkbox and the computed total",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-state-and-actions',
    name: "State and actions",
    videoName: "Stateandactions",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/state-and-actions',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/state-and-actions',
    ...ide(
      span("frontend-genui/src/pages/state-and-actions/state/shop-ui.ts", "// State and actions \u203a Show live app state (Vue tab, src/shop-ui.ts), verbatim. The snippet has no", 25),
      span("frontend-genui/src/pages/state-and-actions/state/CartState.vue", "<!-- State and actions \u203a Show live app state (Vue tab), verbatim. The page gives the file no name. -->", 9),
      span("frontend-genui/src/pages/state-and-actions/functions/shop-ui.ts", "// State and actions \u203a Run your code on a click (Vue tab, src/shop-ui.ts), verbatim. Imports ADDED.", 21),
      span("frontend-genui/src/pages/state-and-actions/functions/CartActions.vue", "<!-- State and actions \u203a Run your code on a click (Vue tab), verbatim. The page gives the file no name. -->", 12),
      span("frontend-genui/src/pages/state-and-actions/functions/components/ProductCard.vue", "<script setup lang=\"ts\">", 24),
      span("frontend-genui/src/pages/state-and-actions/event/plans-ui.ts", "// State and actions \u203a Send a click to the agent. The page publishes only the `events: { onChoose }`", 22),
      span("frontend-genui/src/pages/state-and-actions/writable/components/CheckoutForm.vue", "<script setup lang=\"ts\">", 7),
      span("frontend-genui/src/pages/state-and-actions/demos/StateDemo.vue", "<!-- ADDED (harness): the page's state component (CartState) inside the provider, the app's cart", 16),
      span("frontend-genui/src/subpages/stand-ins/index.ts", "/**", 64),
    ),
    prompt: "Show a ProductCard for productId p1 named Trail Runner",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-theming',
    name: "Theming",
    videoName: "Theming",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/theming',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/theming',
    ...ide(
      span("frontend-genui/src/pages/theming/Providers.vue", "<!-- Theming \u203a What is this? (Vue tab), verbatim. The page gives the file no name. -->", 17),
      span("frontend-genui/src/pages/theming/theme.ts", "import type { GenerativeUITheme } from \"@copilotkit/vue/v2/generative-ui\";", 3),
      span("frontend-genui/src/pages/theming/demos/DarkDemo.vue", "<!-- ADDED (harness): Colors for each mode. The `theme` value is the page's, verbatim; the provider line", 27),
      span("frontend-genui/src/pages/theming/demos/MapDemo.vue", "<!-- ADDED (harness): The map. The `theme` value is the page's, verbatim (its URLs are placeholders,", 24),
      span("frontend-genui/src/pages/theming/theming.css", "/* Theming \u203a Set variables in CSS, verbatim. */", 4),
    ),
    prompt: "Show a card with a slider for seats, a checkbox and a primary button",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-transports',
    name: "Transports",
    videoName: "Transports",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/transports',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/transports',
    ...ide(
      span("frontend-genui/src/pages/transports/ToolTransport.vue", "<!-- Transports \u203a Tool transport (Vue tab): the provider line, verbatim; the closing tag and chat are harness. -->", 12),
      span("frontend-genui/src/pages/transports/MarkdownTransport.vue", "<!-- Transports \u203a Markdown transport (Vue tab): the provider line, verbatim; the closing tag and chat are harness. -->", 12),
      span("frontend-genui/src/pages/transports/OnlySomeAgents.vue", "<!-- Transports \u203a Only some agents (Vue tab): the provider, verbatim; the closing tag and chat are harness. -->", 15),
      span("frontend-genui/src/pages/transports/RuntimeTrue.vue", "<!-- Transports \u203a Tool transport: the runtime option generativeUI: true (backend/server.ts, /api/copilotkit-genui-transports). The provider line is the Tool transport one. -->", 13),
      span('backend/server.ts', 'const genuiTransportsRuntime', /^\}\);/),
    ),
    prompt: "Compare the Starter ($9), Team ($29) and Enterprise ($99) plans in a table",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-markdown-mode',
    name: "Markdown mode",
    videoName: "Markdownmode",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/markdown-mode',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/markdown-mode',
    ...ide(
      span("frontend-genui/src/pages/markdown-mode/App.vue", "<script setup lang=\"ts\">", 10),
      span("frontend-genui/src/pages/markdown-mode/demos/OwnPromptDemo.vue", "<!-- Markdown mode \u203a Build your own prompt (Vue tab): the provider, verbatim; the closing tag and chat are harness. -->", 15),
      span("frontend-genui/src/pages/markdown-mode/demos/TargetDemo.vue", "<!-- ADDED (harness): Markdown mode \u203a Where the UI renders: \"On the page. A block with a target,", 19),
    ),
    prompt: "Give me a plan estimator with a seats slider and the monthly price",
    waitAfterPromptMs: 4000,
  },
  {
    id: 'generative-ui-components-from-a2ui',
    name: "Adopt from A2UI",
    videoName: "AdoptfromA2UI",
    docPath: 'https://docs.copilotkit.ai/generative-ui/components/from-a2ui',
    docStorage: { frontend_framework: 'vue' },
    route: 'generative-ui/components/from-a2ui',
    ...ide(
      span("frontend-genui/src/pages/from-a2ui/app-ui.ts", "// Adopt from A2UI \u203a Convert a custom catalog, \"After\" (Vue tab), verbatim. The snippet uses `z`,", 21),
      span("frontend-genui/src/pages/from-a2ui/AfterDemo.vue", "<!--", 16),
      span("frontend-genui/src/subpages/stand-ins/Airport.vue", "<script setup lang=\"ts\">", 11),
      span("frontend-genui/src/subpages/stand-ins/Arrow.vue", "<!-- ADDED: stand-in for `Arrow` (Adopt from A2UI), never defined on the page. -->", 2),
    ),
    prompt: "Show my flight from SFO (San Francisco) to JFK (New York): two Airports with an Arrow between them, in a Row",
    waitAfterPromptMs: 4000,
  },
  // ADDED 2026-12-23 (owner's page list). Appended after the existing pages so every earlier clip
  // keeps its number. The two interrupt pages pass only if the interrupt panel itself appears.
  {
    id: 'human-in-the-loop-useInterrupt',
    name: 'Interactivity - Pausing the Agent for Input',
    videoName: 'PausingtheAgentforInput',
    docPath: 'human-in-the-loop/useInterrupt',
    route: 'human-in-the-loop/useInterrupt',
    ...ide(
      span(`${DEMOS}/interrupts/ApprovalPanel.vue`, '<script setup', /^<\/template>/),
      span(`${DEMOS}/interrupts/MultiInterrupt.vue`, '<script setup', /^<\/template>/),
      template(demo('human-in-the-loop/useInterrupt')),
    ),
    prompt: 'Pay invoice INV-1042 for $1,250 to Acme Corp. This payment needs my approval first.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'human-in-the-loop-headless',
    name: 'Interactivity - Headless Interrupts',
    videoName: 'HeadlessInterrupts',
    docPath: 'human-in-the-loop/headless',
    route: 'human-in-the-loop/headless',
    ...ide(template(demo('human-in-the-loop/headless')), span(`${DEMOS}/interrupts/ApprovalPanel.vue`, '<script setup', /^<\/template>/)),
    prompt: 'Pay invoice INV-1042 for $1,250 to Acme Corp. This payment needs my approval first.',
    waitAfterPromptMs: 3000,
  },
  // ADDED 2026-12-23: Backend › Runtime pages, out of the QA-RULES §9 exclusion by the owner's decision.
  {
    id: 'backend-copilot-runtime',
    name: 'Backend - Copilot Runtime',
    videoName: 'CopilotRuntime',
    docPath: 'backend/copilot-runtime',
    route: 'backend/copilot-runtime',
    ...ide(
      span(SERVER, 'const runtime = new CopilotRuntime({'),
      span(SERVER, '["/api/copilotkit", createCopilotNodeListener'),
      script(`${DEMOS}/runtime/HeaderForwarding.vue`),
      script(`${DEMOS}/runtime/DirectAgent.vue`),
    ),
    prompt: 'Who are you? Answer in one short sentence.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'backend-runtime-endpoints',
    name: 'Backend - Runtime HTTP endpoints',
    videoName: 'RuntimeHTTPendpoints',
    docPath: 'backend/runtime-endpoints',
    route: 'backend/runtime-endpoints',
    ...ide(
      span(SERVER, '["/api/copilotkit-single", createCopilotNodeListener'),
      template(demo('backend/runtime-endpoints')),
      script(`${DEMOS}/runtime/EndpointProbe.vue`),
    ),
    prompt: 'Say hello in five words.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'backend-custom-agent',
    name: 'Backend - Use any model router',
    videoName: 'Useanymodelrouter',
    docPath: 'backend/custom-agent',
    route: 'backend/custom-agent',
    ...ide(span(`${A}/routers.ts`, 'export function routerAgents('), script(`${DEMOS}/routers/RouterHelpers.vue`)),
    prompt: 'Say hello in five words.',
    prompts: [
      'Say hello in five words.',
      'Change the page color to teal using your tool.',
      'What is the active workspace?',
      'What is 17 times 23? Think it through, then give the number.',
    ],
    waitAfterPromptMs: 2500,
  },
  {
    id: 'backend-agent-runner',
    name: 'Backend - AgentRunner and persistence',
    videoName: 'AgentRunnerandpersistence',
    docPath: 'backend/agent-runner',
    route: 'backend/agent-runner',
    ...ide(
      span(`${A}/runtime.ts`, 'export class MyRunner extends InMemoryAgentRunner {'),
      span(SERVER, 'const supersedeRuntime = new CopilotRuntime({'),
      span(SERVER, 'const sqliteRuntime = new CopilotRuntime({'),
      script(`${DEMOS}/runtime/RunnerProbe.vue`),
    ),
    prompt: 'Say hello in five words.',
    waitAfterPromptMs: 2500,
  },
  {
    id: 'backend-ag-ui',
    name: 'Backend - Connect AG-UI agents',
    videoName: 'ConnectAGUIagents',
    docPath: 'backend/ag-ui',
    route: 'backend/ag-ui',
    ...ide(script('frontend/src/components/EventLog.vue'), span(`${A}/runtime.ts`, 'export function aguiAgents()')),
    prompt: 'Say hello in five words.',
    prompts: ['Say hello in five words.', 'Who are you? Answer in one sentence.', 'What is the weather in Paris?'],
    waitAfterPromptMs: 2500,
  },
];

/** Pages that are built but not filmed (not ✅ in assignment.json). */
export const SKIP_RECORDING: Record<string, string> = {
  'built-in-agent-advanced-configuration': '⚠️ prompt override silently ignored (FINDINGS.md #2)',
  'multi-agent-subagents': '❌ code missing in docs (FINDINGS.md #1)',
};

export const PAGES = definePages(withPackageJson(PAGE_DEFS));
