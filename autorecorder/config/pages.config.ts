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
  // Backend › Runtime pages: out of scope (QA-RULES §9), marked `excluded` in assignment.json, not recorded.
];

/** Pages that are built but not filmed (not ✅ in assignment.json). */
export const SKIP_RECORDING: Record<string, string> = {
  'built-in-agent-advanced-configuration': '⚠️ prompt override silently ignored (FINDINGS.md #2)',
  'multi-agent-subagents': '❌ code missing in docs (FINDINGS.md #1)',
  'mcp-apps': 'doc page removed 2026-12-02',
};

export const PAGES = definePages(withPackageJson(PAGE_DEFS));
