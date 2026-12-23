/**
 * The single registry for nav, routes and statuses.
 *
 * Mirrors the sidebar of https://docs.copilotkit.ai/vue/built-in-agent as
 * probed on DOC_SYNC_DATE, limited to the sections on the requested
 * checklist. Groups are the doc's separators (Basics, Generative UI, …) and
 * `folder` is the doc's folder inside a group.
 *
 * This file has NO imports on purpose: `autorecorder/coverage.ts` loads it
 * directly in Node to check that every `hasDemo` route is registered with the
 * recorder, in nav order.
 *
 * `docPath` is appended to DOCS_ROOT. Checklist items whose URL redirects
 * back to the Vue root (no Vue page) are kept with `status: "not-in-docs"`
 * and the probe result, so their absence stays visible.
 */

export const DOCS_ROOT = "https://docs.copilotkit.ai";

/** The doc root this suite tracks. */
export const DOC_BASE = "/vue/built-in-agent";

/** Date the doc tree was last probed and snapshotted into docs-snapshot/. */
export const DOC_SYNC_DATE = "2026-11-20";

export type RouteStatus = "working" | "partial" | "broken" | "untested" | "reference" | "not-in-docs";

export const STATUS_LABEL: Record<RouteStatus, string> = {
  working: "Working",
  partial: "Partial",
  broken: "Broken",
  untested: "Untested",
  reference: "Reference",
  "not-in-docs": "Not in Vue docs",
};

export interface RouteMeta {
  path: string;
  title: string;
  /** Path under DOCS_ROOT, e.g. "/vue/built-in-agent/frontend-tools". */
  docPath: string;
  summary: string;
  status: RouteStatus;
  statusNote?: string;
  /** The doc sidebar folder the page sits in, under its group heading. */
  folder?: string;
  /** Owns a live, chrome-free surface at `<path>/demo-chat`. */
  hasDemo?: boolean;
  /** Requires CopilotKit Intelligence / a license to fully work. */
  premium?: boolean;
  /** For not-in-docs items: what was probed and what came back. */
  probe?: { result: string; elsewhere?: string };
}

export interface NavGroup {
  title: string;
  routes: RouteMeta[];
}

export function demoPath(route: RouteMeta): string | undefined {
  if (!route.hasDemo) return undefined;
  return route.path === "/" ? "/demo-chat" : `${route.path}/demo-chat`;
}

export function docUrl(route: RouteMeta): string {
  return `${DOCS_ROOT}${route.docPath}`;
}

const B = DOC_BASE;

const missing = (path: string, title: string, slug: string, result: string, folder?: string): RouteMeta => ({
  path,
  title,
  docPath: `${B}/${slug}`,
  folder,
  summary: "In the doc sidebar, but the URL has no Vue page: it redirects to the Vue root.",
  status: "not-in-docs",
  probe: { result },
});

const ROOT_308 = `308 → ${B} (.md twin: 404)`;

export const NAV: NavGroup[] = [
  {
    title: "Getting Started",
    routes: [
      {
        path: "/",
        title: "Introduction",
        docPath: B,
        summary: "What this harness covers, the agents the runtime registers, and a runtime connection check.",
        status: "reference",
      },
      {
        path: "/quickstart",
        hasDemo: true,
        title: "Quickstart",
        docPath: B,
        summary: "The quickstart verbatim: a `default` BuiltInAgent on a Node runtime, and CopilotChat inside CopilotKitProvider.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: streamed reply from the default agent.",
      },
    ],
  },
  {
    title: "Basics",
    routes: [
      {
        path: "/prebuilt-components",
        hasDemo: true,
        folder: "Chat",
        title: "Prebuilt Components",
        docPath: `${B}/prebuilt-components`,
        summary: "CopilotChat, CopilotSidebar and CopilotPopup over `my-agent`, with starter suggestions from useConfigureSuggestions.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: Summarize suggestion shown; all three surfaces answer and share the conversation.",
      },
      missing("/custom-look-and-feel/css", "CSS Customization", "custom-look-and-feel/css", ROOT_308, "Chat › Custom Look and Feel"),
      {
        path: "/custom-look-and-feel/slots",
        hasDemo: true,
        folder: "Chat › Custom Look and Feel",
        title: "Slots (Subcomponents)",
        docPath: `${B}/custom-look-and-feel/slots`,
        summary: "Every slot sample on the page: welcome screen, assistant toolbar, disclaimer, classes, props override, custom component, two and three levels deep, labels.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: all 9 samples render (welcome screen, Reviewed badge, disclaimer, classes, props, custom view, 2- and 3-level nesting, labels). The labels sample needs a type cast.",
      },
      {
        path: "/custom-look-and-feel/headless-ui",
        hasDemo: true,
        folder: "Chat › Custom Look and Feel",
        title: "Headless UI",
        docPath: `${B}/custom-look-and-feel/headless-ui`,
        summary: "The minimal useAgent + useCopilotKit chat, and the complete CopilotChatMessageView composition, both under CopilotChatConfigurationProvider.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: minimal text chat and the CopilotChatMessageView composition.",
      },
      missing("/multimodal-attachments", "Multimodal Attachments", "multimodal-attachments", ROOT_308, "Chat"),
      missing("/voice", "Voice", "voice", ROOT_308, "Chat"),
      {
        path: "/threads/drawer",
        hasDemo: true,
        premium: true,
        folder: "Threads",
        title: "Threads Drawer",
        docPath: `${B}/prebuilt-components/copilot-threads-drawer`,
        summary: "CopilotThreadsDrawer beside CopilotChat, a custom New conversation button, the controlled thread id, and the row slot.",
        status: "broken",
        statusNote: "Without a license the drawer stays on “Loading threads…” instead of the documented locked view. New conversation and the controlled thread id work. Licensed path untested (needs Intelligence).",
      },
      {
        path: "/threads/headless",
        hasDemo: true,
        premium: true,
        folder: "Threads",
        title: "Headless Threads",
        docPath: `${B}/headless-threads`,
        summary: "The doc's ThreadSidebar over useThreads (switch, rename, archive, delete) plus pagination.",
        status: "untested",
        statusNote: "Needs an Intelligence-connected runtime (CPK_INTELLIGENCE_API_KEY); without one the list cannot fill.",
      },
      {
        path: "/frontend-tools",
        hasDemo: true,
        title: "Frontend Tools",
        docPath: `${B}/frontend-tools`,
        summary: "The doc's DashboardAgent: a filter_incidents tool that runs in the browser and changes Vue state.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: filter_incidents ran in the browser (sev1, then all).",
      },
    ],
  },
  {
    title: "Generative UI",
    routes: [
      missing("/generative-ui", "Overview", "generative-ui", `308 → ${B}/generative-ui/tool-based (no overview page)`),
      {
        path: "/generative-ui/tool-based",
        hasDemo: true,
        folder: "Controlled",
        title: "Components as Tools",
        docPath: `${B}/generative-ui/tool-based`,
        summary: "useComponent registers WeatherCard as the show_weather tool; the agent calls it and the card renders in chat.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: WeatherCard rendered by show_weather. With the doc's bare question gpt-6-luna usually declines to invent weather values.",
      },
      {
        path: "/generative-ui/tool-rendering",
        hasDemo: true,
        folder: "Controlled",
        title: "Tool Call Rendering",
        docPath: `${B}/generative-ui/tool-rendering`,
        summary: "Default wildcard renderer, a custom catch-all, and a per-tool get_weather renderer, against the doc's TanStack `weather` tool.",
        status: "partial",
        statusNote: "All three frontend renderer patterns work against a defineTool get_weather. The doc's TanStack backend fails (chat() needs a threadId) and names its tool weather, not get_weather.",
      },
      // ADDED 2026-12-08 (owner's request): in the React sidebar; the page's Vue tab is built.
      {
        path: "/generative-ui/components",
        hasDemo: true,
        title: "Components and surfaces",
        docPath: "/generative-ui/components",
        summary: "The page's Vue tab: its own runtime (BuiltInAgent factory mode, TanStack AI) and an app whose CopilotKitProvider gets :generativeUI=\"{ ui: standardUI }\", with the chart and map plugins.",
        status: "broken",
        statusNote: "Every run fails with “chat() needs a threadId” (FINDINGS.md #7). Runs as its own Vite app in frontend-genui/ (:5181, runtime :8482): its main.ts plugins and provider would change every other page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/surfaces",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Surfaces",
        docPath: "/generative-ui/components/surfaces",
        summary: "The page's Vue tab, in frontend-genui/src/pages/surfaces/ (Vite :5181/surfaces), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/catalogs",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Catalogs",
        docPath: "/generative-ui/components/catalogs",
        summary: "The page's Vue tab, in frontend-genui/src/pages/catalogs/ (Vite :5181/catalogs), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/standard-catalog",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Standard catalog",
        docPath: "/generative-ui/components/standard-catalog",
        summary: "The page's Vue tab, in frontend-genui/src/pages/standard-catalog/ (Vite :5181/standard-catalog), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/state-and-actions",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "State and actions",
        docPath: "/generative-ui/components/state-and-actions",
        summary: "The page's Vue tab, in frontend-genui/src/pages/state-and-actions/ (Vite :5181/state-and-actions), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/theming",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Theming",
        docPath: "/generative-ui/components/theming",
        summary: "The page's Vue tab, in frontend-genui/src/pages/theming/ (Vite :5181/theming), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/transports",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Transports",
        docPath: "/generative-ui/components/transports",
        summary: "The page's Vue tab, in frontend-genui/src/pages/transports/ (Vite :5181/transports), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/markdown-mode",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Markdown mode",
        docPath: "/generative-ui/components/markdown-mode",
        summary: "The page's Vue tab, in frontend-genui/src/pages/markdown-mode/ (Vite :5181/markdown-mode), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page (React sidebar, Vue tab).
      {
        path: "/generative-ui/components/from-a2ui",
        hasDemo: true,
        folder: "Components and surfaces",
        title: "Adopt from A2UI",
        docPath: "/generative-ui/components/from-a2ui",
        summary: "The page's Vue tab, in frontend-genui/src/pages/from-a2ui/ (Vite :5181/from-a2ui), against backend/server.ts :8480.",
        status: "working",
        statusNote: "Local probes pass (2026-12-08). Runs in frontend-genui/ with the Components and surfaces page.",
      },
      missing("/generative-ui/a2ui", "A2UI", "generative-ui/a2ui", ROOT_308, "Declarative"),
      missing("/generative-ui/a2ui/dynamic-schema", "Dynamic Schema A2UI", "generative-ui/a2ui/dynamic-schema", ROOT_308, "Declarative › A2UI"),
      missing("/generative-ui/a2ui/fixed-schema", "Fixed Schema A2UI", "generative-ui/a2ui/fixed-schema", ROOT_308, "Declarative › A2UI"),
    ],
  },
  {
    title: "Interactivity",
    routes: [
      {
        path: "/shared-state",
        hasDemo: true,
        folder: "Shared state",
        title: "Shared State",
        docPath: `${B}/shared-state`,
        summary: "SharedWorkspace reads agent.state and writes it with setState; the `workspace` agent updates it with its built-in state tools.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: seed, agent → app (notes via AGUISendStateDelta) and app → agent (tone) all land.",
      },
      {
        path: "/shared-state/agent-readonly",
        hasDemo: true,
        folder: "Shared state",
        title: "Agent Read-Only Context",
        docPath: `${B}/shared-state/agent-readonly`,
        summary: "useAgentContext publishes the active workspace to the agent as read-only context.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: the agent answers northstar from useAgentContext.",
      },
      // ADDED: 2026-12-02, tracked page; built 2026-12-07 from the live Vue page.
      {
        path: "/shared-state/rendering-in-app",
        hasDemo: true,
        folder: "Shared state",
        title: "Render agent state in your app",
        docPath: `${B}/shared-state/rendering-in-app`,
        summary: "Canvas.vue reads agent.value.state with useAgent and renders it beside CopilotChat (default agent).",
        status: "partial",
        statusNote: "Built 2026-12-07 from the live Vue page; see assignment.json for the probe result.",
      },
      {
        path: "/human-in-the-loop",
        hasDemo: true,
        folder: "Human-in-the-loop",
        title: "HITL Overview",
        docPath: `${B}/human-in-the-loop`,
        summary: "useHumanInTheLoop: schedule_meeting renders TimePickerCard and the run resumes with the user's choice.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: TimePickerCard rendered with respond; the run resumed with 09:00. The doc's card needs a type cast.",
      },
      // ADDED: 2026-12-23 (owner's page list), built from the live Vue page.
      {
        path: "/human-in-the-loop/useInterrupt",
        hasDemo: true,
        folder: "Human-in-the-loop",
        title: "Pausing the Agent for Input",
        docPath: `${B}/human-in-the-loop/useInterrupt`,
        summary: "The page's ApprovalPanel (useInterrupt({ renderInChat: false })) and multi-interrupt list beside CopilotChat (default agent).",
        status: "broken",
        statusNote: "The page says interrupts are unavailable on the Built-in Agent; no run ends with an interrupt, so the panel never renders. See assignment.json.",
      },
      // ADDED: 2026-12-23 (owner's page list). The page has no code; the panel is the useInterrupt page's.
      {
        path: "/human-in-the-loop/headless",
        hasDemo: true,
        folder: "Human-in-the-loop",
        title: "Headless Interrupts",
        docPath: `${B}/human-in-the-loop/headless`,
        summary: "The page shows no code; the useInterrupt page's ApprovalPanel is rendered in a side panel outside the chat (default agent).",
        status: "broken",
        statusNote: "No code on the page, and the Built-in Agent emits no interrupts, so nothing pends. See assignment.json.",
      },
      // ADDED: 2026-12-02, tracked page; built 2026-12-07 from the live Vue page.
      {
        path: "/human-in-the-loop/governed-actions",
        hasDemo: true,
        folder: "Human-in-the-loop",
        title: "Governed Action Approval UI",
        docPath: `${B}/human-in-the-loop/governed-actions`,
        summary: "GovernedActionApproval (useInterrupt) and GovernedActionTool (useHumanInTheLoop approve_governed_action → GovernedActionCard) beside CopilotChat.",
        status: "partial",
        statusNote: "Built 2026-12-07 from the live Vue page; see assignment.json for the probe result.",
      },
    ],
  },
  {
    title: "Agent capabilities",
    routes: [
      {
        path: "/built-in-agent/server-tools",
        hasDemo: true,
        folder: "Built-in Agent",
        title: "Server Tools",
        docPath: `${B}/server-tools`,
        summary: "defineTool tools on the server: single tool, several tools with maxSteps, thrown errors, unserializable results, and a frontend tool with a colliding name.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: single and chained tools, thrown error relayed, server tool wins the getWeather collision.",
      },
      {
        path: "/built-in-agent/mcp-servers",
        hasDemo: true,
        folder: "Built-in Agent",
        title: "MCP Servers",
        docPath: `${B}/mcp-servers`,
        summary: "mcpServers over HTTP with tool-name collisions and prefixes, a cached mcpClients provider, and an unreachable server.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: staging_/production_ prefixes, own getUser keeps its name, cached mcpClients, offline server skipped. SSE transport untested.",
      },
      {
        path: "/built-in-agent/model-selection",
        hasDemo: true,
        folder: "Built-in Agent",
        title: "Model Selection",
        docPath: `${B}/model-selection`,
        summary: "Every model sample on the page, one agent each: model strings, apiKey, AI SDK instances, OpenRouter, and a per-request model override.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: OpenAI (colon and slash), Anthropic, AI SDK instance, provider.chat() and properties → forwardedProps.model. Google (no credits), MiniMax and OpenRouter (no key) untested.",
      },
      {
        path: "/built-in-agent/advanced-configuration",
        hasDemo: true,
        folder: "Built-in Agent",
        title: "Advanced Configuration",
        docPath: `${B}/advanced-configuration`,
        summary: "toolChoice, system prompt, generation parameters, providerOptions, overridable properties, message forwarding, and urlDownload validation.",
        status: "partial",
        statusNote: "toolChoice, prompt, providerOptions, message forwarding, urlDownload validation and model/temperature overrides work. A `prompt` override is silently ignored, though the doc lists it as overridable.",
      },
      {
        path: "/multi-agent/subagents",
        hasDemo: true,
        title: "Sub-agents",
        docPath: `${B}/multi-agent/subagents`,
        summary: "The doc's research / writing / critique sub-agent tools under a TanStack supervisor, with a delegation log read from shared state.",
        status: "broken",
        statusNote: "The doc's TanStack supervisor fails: chat() needs a threadId (@tanstack/ai 1.x). Nothing is delegated and state.delegations stays empty.",
      },
    ],
  },
  {
    title: "Backend",
    routes: [
      {
        path: "/backend/copilot-runtime",
        hasDemo: true,
        folder: "Runtime",
        title: "Copilot Runtime",
        docPath: `${B}/backend/copilot-runtime`,
        summary: "What /info registers, the default agent, header forwarding to a remote AG-UI agent, and a direct agents__unsafe_dev_only connection.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: /info keys, default agent, header forwarding under the deny policy, direct agents__unsafe_dev_only connection.",
      },
      {
        path: "/backend/runtime-endpoints",
        hasDemo: true,
        folder: "Runtime",
        title: "Runtime HTTP endpoints",
        docPath: `${B}/backend/runtime-endpoints`,
        summary: "Every multi-route endpoint and the single-route envelope, called from the browser, with the raw status and body.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: every route answers as documented and the Vue client works against single-route, pinned and discovered. GET /info on single-route is 405 (doc: 404).",
      },
      {
        path: "/backend/custom-agent",
        hasDemo: true,
        folder: "Runtime",
        title: "Use any model router",
        docPath: `${B}/backend/custom-agent`,
        summary: "Factory mode: one agent per AI SDK / TanStack AI / Custom tab of every example on the page.",
        status: "broken",
        statusNote: "2026-12-23: AI SDK and Custom factories work (tools, context, forwardedProps, async). Every TanStack AI factory fails: chat() needs a threadId (FINDINGS.md #10).",
      },
      {
        path: "/backend/agent-runner",
        hasDemo: true,
        folder: "Runtime",
        title: "AgentRunner and persistence",
        docPath: `${B}/backend/agent-runner`,
        summary: "MyRunner over a bounded InMemoryAgentRunner, a second run on a busy thread (throw vs supersede), and SqliteAgentRunner.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: Thread already running by default, supersede finishes the new run, stop works, SQLite read routes 422, SQLite chat answers.",
      },
      {
        path: "/backend/ag-ui",
        hasDemo: true,
        folder: "Runtime",
        title: "Connect AG-UI agents",
        docPath: `${B}/backend/ag-ui`,
        summary: "agent.subscribe with every callback in the doc's table, the frontend proxy class, and an HttpAgent on a remote AG-UI server.",
        status: "working",
        statusNote: "Verified 2026-11-20 by the autorecorder against a live model: every run/text/message/tool callback fires; frontend holds a ProxiedCopilotRuntimeAgent; HttpAgent on :8000 answers.",
      },
      missing("/backend/authentication", "Authentication", "auth", ROOT_308, "Runtime"),
    ],
  },
  {
    title: "Reference",
    routes: [
      {
        path: "/troubleshooting",
        title: "Known issues & notes",
        docPath: `${B}/troubleshooting/common-issues`,
        summary: "Every doc-vs-package discrepancy found while building this suite, plus run notes.",
        status: "reference",
      },
    ],
  },
];

export const ALL_ROUTES: RouteMeta[] = NAV.flatMap((g) => g.routes);

export function findRoute(path: string): RouteMeta | undefined {
  return ALL_ROUTES.find((r) => r.path === path);
}
