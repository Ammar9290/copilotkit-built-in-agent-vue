/**
 * Notes for each demo route: what it demonstrates, what to try, which of this
 * repo's files to show, and the doc-vs-package notes found while building it.
 *
 * RouteNotes.vue renders these under the RouteHeader, in the same order on
 * every page: What it demonstrates (+ Try it) → callouts → The demo → source
 * panels. File paths are repo-relative (see lib/source.ts).
 */

export interface SourcePanel {
  title: string;
  description?: string;
  files: string[];
}

export interface NoteCallout {
  tone: "info" | "warn" | "premium" | "success" | "error";
  title: string;
  body: string;
}

export interface RouteNotes {
  demonstrates: string;
  tryIt: { prompts: string[]; pass: string; fail?: string };
  /** Shown as "The demo": the demo-chat file plus the doc components it uses. */
  demoFiles: string[];
  sources?: SourcePanel[];
  callouts?: NoteCallout[];
}

const demo = (path: string) => `frontend/src/routes${path}/demo-chat/DemoChat.vue`;
const D = "frontend/src/demos";
const A = "backend/agents";
const KEY_FAIL = "No reply and a red error in the chat: the runtime has no OPENAI_API_KEY, or it is not running.";
const TANSTACK: NoteCallout = {
  tone: "error",
  title: "TanStack AI samples fail: chat() needs a threadId",
  body: "Every `@tanstack/ai` 1.x release (1.0.0 → 1.8.0) requires `threadId` in `chat()` options, and none of the doc's TanStack samples pass one. The run ends in `RUN_ERROR: chat() needs a threadId`. The samples are kept as written; their only change is a commented `@ts-expect-error`, because the types reject them too.",
};

const backend = (title: string, files: string[], description?: string): SourcePanel => ({ title, files, description });

export const NOTES: Record<string, RouteNotes> = {
  "/quickstart": {
    demonstrates:
      "The quickstart as written: a Node `server.ts` that hosts `CopilotRuntime` with a `default` BuiltInAgent through `createCopilotNodeListener` (CORS on), and an `App.vue` whose `CopilotKitProvider` points at it and renders `CopilotChat`. The demo mounts the doc's App.vue with its own provider.",
    tryIt: { prompts: ["Can you tell me a joke?"], pass: "The reply streams into the chat. The Inspector button sits in the top-right corner.", fail: KEY_FAIL },
    demoFiles: [demo("/quickstart"), `${D}/quickstart/App.vue`, "frontend/src/main.ts"],
    sources: [backend("The runtime", ["backend/server.ts", `${A}/basics.ts`], "The doc's server.ts, extended to host every page's agents.")],
    callouts: [{ tone: "info", title: "One change", body: "The doc hardcodes `runtime-url=\"http://localhost:8200/api/copilotkit\"`; here it is `VITE_RUNTIME_URL` so the port can move." }],
  },

  "/prebuilt-components": {
    demonstrates:
      "`CopilotChat`, `CopilotSidebar` and `CopilotPopup` over `my-agent`, one tab each, plus the doc's `useConfigureSuggestions` call in a child of the provider. The surfaces share one agent, so the conversation carries across tabs.",
    tryIt: {
      prompts: ["Click the Summarize suggestion", "Can you tell me a joke?", "Switch to CopilotSidebar and ask for a fun fact"],
      pass: "The Summarize pill shows on the empty chat; every surface answers and shows the earlier turns.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/prebuilt-components"), `${D}/prebuilt/Suggestions.vue`],
  },

  "/custom-look-and-feel/slots": {
    demonstrates:
      "Each slot sample on the page, one tab each: the `welcome-screen` slot, `toolbar-items` in an assistant message, the input `disclaimer` slot, Tailwind classes and props through `v-bind`, a custom message view, two- and three-level nesting (`copy-button` keeping `onCopy`), and the `labels` prop.",
    tryIt: {
      prompts: ["Welcome screen → Show my open tickets", "Assistant message → ask anything", "Three levels → click Copy response", "Labels / Disclaimer → look at the composer"],
      pass: "Each tab shows its customisation: the Reviewed badge, the dashed outline, the text-only CustomMessageView, 👍 Helpful, Copy response (counter goes to 1×), the custom placeholder, the amber disclaimer.",
    },
    demoFiles: [
      demo("/custom-look-and-feel/slots"),
      `${D}/slots/WelcomeScreen.vue`,
      `${D}/slots/AssistantMessage.vue`,
      `${D}/slots/Disclaimer.vue`,
      `${D}/slots/TailwindClasses.vue`,
      `${D}/slots/PropsOverride.vue`,
      `${D}/slots/CustomComponents.vue`,
      `${D}/slots/CustomMessageView.vue`,
      `${D}/slots/TwoLevels.vue`,
      `${D}/slots/CustomToolbarAction.vue`,
      `${D}/slots/ThreeLevels.vue`,
      `${D}/slots/Labels.vue`,
    ],
    callouts: [
      { tone: "warn", title: "labels: types reject the sample", body: "In 1.89.0 and 1.90.0 the `labels` prop is typed as the literal default strings, so the doc's custom labels do not compile. The sample keeps its values with an `as never` cast; at runtime the labels apply." },
      { tone: "info", title: "Components the doc names but does not show", body: "`CustomMessageView` and `CustomToolbarAction` are referenced but not given; minimal versions are in this repo." },
    ],
  },

  "/custom-look-and-feel/headless-ui": {
    demonstrates:
      "The minimal `HeadlessChat` (useAgent + useCopilotKit, text only) and the complete `RenderedMessages` (CopilotChatMessageView with the assistant and user message components inside bubble chrome), both under `CopilotChatConfigurationProvider agent-id=\"my-agent\"` as the doc says.",
    tryIt: {
      prompts: ["Minimal: Say hello in five words.", "Complete: name two Vue composables as a markdown list"],
      pass: "Minimal: plain text articles and “Thinking…” while running. Complete: the left column renders markdown inside green/indigo bubbles.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/custom-look-and-feel/headless-ui"), `${D}/headless/HeadlessChat.vue`, `${D}/headless/RenderedMessages.vue`],
    callouts: [{ tone: "info", title: "Layout", body: "RenderedMessages has no composer, so the Complete tab places HeadlessChat next to it to send messages. Both read the same `my-agent`." }],
  },

  "/threads/drawer": {
    demonstrates:
      "`CopilotThreadsDrawer` beside `CopilotChat` under a shared `CopilotChatConfigurationProvider agent-id=\"support\"`, the doc's own New conversation button (`startNewThread`), the controlled `threadId` variant with `on-thread-select` / `on-new-thread`, and the `header` web-component slot plus the `#row` scoped slot.",
    tryIt: {
      prompts: ["Send a message, then switch tabs", "Own New conversation button → click it", "Controlled thread id → click New conversation"],
      pass: "New conversation shows a fresh welcome screen; the controlled tab's thread id changes. With a license, rows appear after the first run. Without one, the doc says the drawer shows a locked view.",
    },
    demoFiles: [demo("/threads/drawer"), `${D}/threads/NewConversationButton.vue`, `${D}/threads/ControlledChat.vue`],
    callouts: [
      { tone: "premium", title: "Requires CopilotKit Intelligence", body: "Threads are stored server-side by Intelligence. Set `VITE_COPILOTKIT_PUBLIC_LICENSE_KEY` and connect the runtime to Intelligence to test the licensed path." },
      { tone: "error", title: "No locked view without a license", body: "The doc says an unlicensed drawer shows a locked view in place of the list. In 1.89.0 it stays on “Loading threads…”." },
    ],
  },

  "/threads/headless": {
    demonstrates:
      "The doc's `ThreadSidebar` over `useThreads({ agentId: \"my-agent\", limit: 20 })`: switch with `setActiveThreadId(id, { explicit: true })`, rename, archive, delete and Load more, next to `CopilotChat` in one configuration provider.",
    tryIt: { prompts: ["Send a message"], pass: "With Intelligence: a row appears, and clicking it replays that thread. The harness line shows `error`." },
    demoFiles: [demo("/threads/headless"), `${D}/threads/ThreadSidebar.vue`],
    callouts: [{ tone: "premium", title: "Untested: needs an Intelligence runtime", body: "The doc's runtime step uses `CopilotKitIntelligence` with a `CPK_INTELLIGENCE_API_KEY`. This repo's runtime has none, so the list cannot fill; the status line shows what useThreads reports." }],
  },

  "/frontend-tools": {
    demonstrates: "The doc's DashboardAgent: `useFrontendTool` registers `filter_incidents`, the agent calls it, and the handler sets a Vue ref in the browser and returns `{ applied: true }`.",
    tryIt: { prompts: ["Show only sev1 incidents.", "Now show all incidents again."], pass: "“Current filter” changes to sev1, then all; the agent replies after each.", fail: KEY_FAIL },
    demoFiles: [demo("/frontend-tools"), `${D}/frontend-tools/DashboardAgent.vue`],
  },

  "/generative-ui/tool-based": {
    demonstrates: "`useComponent` registers `WeatherCard` as the `show_weather` tool; the `default` agent calls it and the card renders inline with the tool arguments as props.",
    tryIt: {
      prompts: ["What is the weather in Paris? Show it with the weather card.", "Show a weather card for Paris: 18 degrees, sunny."],
      pass: "A blue weather card with city, temperature and condition appears in the chat.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/generative-ui/tool-based"), `${D}/tool-based/AgentExperience.vue`, `${D}/tool-based/WeatherCard.vue`],
    callouts: [
      {
        tone: "info",
        title: "The doc's prompt, on gpt-6-luna",
        body: "The page says asking for the weather in Paris shows a card. The `default` agent has no weather source, and gpt-6-luna usually replies that it cannot access live weather instead of inventing values for `show_weather`. Give it the values and the card renders.",
      },
    ],
  },

  "/generative-ui/tool-rendering": {
    demonstrates:
      "The three renderer patterns (default wildcard, custom catch-all, per-tool `get_weather` with wildcard fallback) against two backends: the doc's TanStack `weather` tool, and a harness `defineTool` agent with `get_weather` and `get_air_quality`.",
    tryIt: {
      prompts: ["Harness backend → What is the weather in Paris?", "Per-tool renderer → weather in Oslo, then air quality in Rome", "Doc backend → What is the weather in Paris?"],
      pass: "Harness backend: the status card, the dark BrandedToolCard, then WeatherToolCard for get_weather and the default card for get_air_quality.",
      fail: "Doc backend: no tool call and no reply (RUN_ERROR, see below).",
    },
    demoFiles: [
      demo("/generative-ui/tool-rendering"),
      `${D}/tool-rendering/DefaultRendering.vue`,
      `${D}/tool-rendering/CatchAllRendering.vue`,
      `${D}/tool-rendering/PerToolRendering.vue`,
      `${D}/tool-rendering/WeatherToolCard.vue`,
      `${D}/tool-rendering/BrandedToolCard.vue`,
    ],
    sources: [backend("Backends", [`${A}/generative-ui.ts`])],
    callouts: [
      TANSTACK,
      { tone: "warn", title: "Backend and frontend names differ", body: "The doc's backend tool is `weather`; every frontend sample renders `get_weather`. Even when the backend runs, the per-tool renderer would never match it." },
      { tone: "warn", title: "Adaptations", body: "The doc renders `<CopilotChat />` on the `default` agent, which has no tools; an `agentId` prop is added. `WeatherToolCard` declares only part of the render props, which the types reject, so it is passed with `as never`. `BrandedToolCard` is not given by the doc." },
    ],
  },

  "/shared-state": {
    demonstrates:
      "`SharedWorkspace` reads `agent.state` through `useAgent({ agentId: \"workspace\", updates: [OnStateChanged] })` and writes `preferences.tone` with `setState`. The `workspace` BuiltInAgent declares nothing extra: config mode gives it AGUISendStateSnapshot/Delta. The seed step writes the doc's `todos` shape.",
    tryIt: {
      prompts: ['Add two notes to the workspace: "buy milk" and "call Sam".', "Click Prefer concise answers", "What tone preference is set in the workspace state?"],
      pass: "The notes appear in the list, the raw state shows tone: concise, and the agent reads the tone back.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/shared-state"), `${D}/shared-state/SharedWorkspace.vue`, `${D}/shared-state/SeedState.vue`],
    sources: [backend("The agent", [`${A}/basics.ts`])],
    callouts: [
      { tone: "warn", title: "The seed step is a React sample", body: "The Vue page shows the seeding step as `app/page.tsx` with `useEffect` and `@copilotkit/react-core/v2`. SeedState.vue is its Vue translation." },
      { tone: "info", title: "State streaming", body: "The page says streaming partial state is not available for the Built-in Agent yet; nothing is built for it." },
      { tone: "info", title: "No text after a state write", body: "The doc's `workspace` agent has the default `maxSteps` (1), so a turn that calls AGUISendStateDelta ends there: the notes appear, but the chat shows no reply text." },
    ],
  },

  "/shared-state/agent-readonly": {
    demonstrates: "The doc's `WorkspaceContext` publishes `northstar` with `useAgentContext`; the Built-in Agent adds each entry to its system prompt.",
    tryIt: { prompts: ["Which workspace is active?"], pass: "The agent answers northstar.", fail: KEY_FAIL },
    demoFiles: [demo("/shared-state/agent-readonly"), `${D}/readonly/WorkspaceContext.vue`],
  },

  "/human-in-the-loop/useInterrupt": {
    demonstrates: "The page's Approve / Cancel example (`useInterrupt({ renderInChat: false })` in `ApprovalPanel.vue`) and its multi-interrupt list, beside `CopilotChat` on the default BuiltInAgent. The panels render only when a run ends with an AG-UI interrupt.",
    tryIt: { prompts: ["Pay invoice INV-1042 for $1,250 to Acme Corp. This payment needs my approval first."], pass: "The panel above the chat shows the interrupt message with Approve and Cancel.", fail: "The agent answers in text and no panel appears: the Built-in Agent emits no interrupts (the page says so)." },
    demoFiles: [demo("/human-in-the-loop/useInterrupt"), `${D}/interrupts/ApprovalPanel.vue`, `${D}/interrupts/MultiInterrupt.vue`],
  },

  "/human-in-the-loop/headless": {
    demonstrates: "The page has no code. The only headless API the docs give, the useInterrupt page's `ApprovalPanel` (`renderInChat: false`), is rendered in a side panel outside the chat (ADDED).",
    tryIt: { prompts: ["Pay invoice INV-1042 for $1,250 to Acme Corp. This payment needs my approval first."], pass: "The side panel shows the pending request with Approve and Cancel.", fail: "Nothing pends: the Built-in Agent emits no interrupts (the page says so)." },
    demoFiles: [demo("/human-in-the-loop/headless"), `${D}/interrupts/ApprovalPanel.vue`],
  },

  "/human-in-the-loop": {
    demonstrates: "Pattern 1: `useHumanInTheLoop` registers `schedule_meeting`; the model calls it, `TimePickerCard` renders with `respond`, and the run resumes with `{ chosen_time: \"09:00\" }`. Pattern 2 (useInterrupt) is not built: the page says interrupts are unavailable on the Built-in Agent.",
    tryIt: { prompts: ["Schedule a meeting with Alex about the Q3 roadmap.", "Click Tomorrow at 09:00"], pass: "The amber picker appears with an enabled button; after the click the agent confirms 09:00.", fail: KEY_FAIL },
    demoFiles: [demo("/human-in-the-loop"), `${D}/hitl/MeetingApproval.vue`, `${D}/hitl/TimePickerCard.vue`],
    callouts: [
      { tone: "warn", title: "Types reject the doc's TimePickerCard", body: "`VueHumanInTheLoopRenderFn` wants a component that accepts every render prop; the doc's card declares only `args` and `respond`. It is passed with `as never`; at runtime it works." },
      { tone: "info", title: "Interrupts", body: "The page says interrupts are temporarily unavailable on the Built-in Agent, but the runtime's /info still advertises `humanInTheLoop.interrupts: true` for every BuiltInAgent." },
    ],
  },

  "/built-in-agent/server-tools": {
    demonstrates:
      "The doc's `defineTool` tools: `getWeather` with maxSteps 2, then searchDocs → createTicket chaining, getUser throwing, bookFlight's nested schema, and an unserializable result. A frontend `getWeather` is mounted next to the server one to test the collision rule.",
    tryIt: {
      prompts: ["What is the weather in Paris?", "Search the docs for 'billing', then create a high priority ticket…", "Look up the user bob@example.com.", "Call getCircular and tell me what it returned."],
      pass: "Tool cards for each call; 72 °F and sunny; the frontend getWeather counter stays at 0×; the thrown error is relayed; getCircular's result shows as a placeholder.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/built-in-agent/server-tools"), `${D}/server-tools/FrontendGetWeather.vue`, "frontend/src/components/ShowToolCalls.vue"],
    sources: [backend("Server tools", [`${A}/server-tools.ts`], "The doc's `search`, `db` and `searchFlights` are not defined on the page; stubs stand in for them.")],
    callouts: [{ tone: "info", title: "Unserializable results", body: "The client receives `[Unserializable tool result from getCircular]` as the tool result, as documented, but the model's reply quoted `{\"name\":\"diagnostics\",\"self\":\"[Circular]\"}`, so the model saw a cycle-safe serialisation rather than the placeholder." }],
  },

  "/built-in-agent/mcp-servers": {
    demonstrates:
      "`mcpServers` over HTTP to two named local servers that both expose `search` (exposed as `staging_search` / `production_search`), the agent's own `getUser` keeping its name over the MCP copy (`production_getUser`), a cached `mcpClients` provider, and an unreachable server being skipped.",
    tryIt: {
      prompts: ['Call the production search tool for "pricing", then call getUser.', "mcpClients → Search for “pricing”.", "one server offline → List every tool name you have."],
      pass: "Tool cards show production_search and getUser (Jane, Admin); the side panel shows which local server received each call; the offline agent still has `search`.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/built-in-agent/mcp-servers")],
    sources: [backend("Agents and local MCP servers", [`${A}/mcp.ts`, "backend/harness/mcp-test-server.ts"], "The doc's server URLs are placeholders; two local streamable-HTTP servers stand in for them.")],
    callouts: [{ tone: "info", title: "SSE transport not exercised", body: "The local servers speak streamable HTTP only, so the `type: \"sse\"` samples (and `headers`) are untested." }],
  },

  "/built-in-agent/model-selection": {
    demonstrates:
      "One agent per sample: `openai:` and `openai/` strings, Anthropic, Google and MiniMax strings, `apiKey`, an AI SDK instance, `provider.chat()`, OpenRouter, and `overridableProperties: [\"model\"]` driven from the provider's `properties`.",
    tryIt: { prompts: ["Which company trained you? Answer in one short sentence."], pass: "Each agent with a key answers (OpenAI / Anthropic); agents without a key fail with a provider error.", fail: KEY_FAIL },
    demoFiles: [demo("/built-in-agent/model-selection"), `${D}/model-selection/OverrideProvider.vue`],
    sources: [backend("Agents", [`${A}/models.ts`])],
    callouts: [
      { tone: "warn", title: "Untested providers", body: "Google: the key in this environment belongs to an account with no prepaid credits (`RUN_ERROR: Your prepayment credits are depleted`). MiniMax and OpenRouter: no key. Without OPENROUTER_API_KEY the AI SDK falls back to OPENAI_API_KEY, which OpenRouter rejects." },
      { tone: "warn", title: "The override sample is React", body: "The page's `properties` example is a React `<CopilotKitProvider runtimeUrl properties={{…}}>`. OverrideProvider.vue is its Vue form. A nonexistent model name in `properties.model` reaches OpenAI, which proves the override is applied." },
    ],
  },

  "/built-in-agent/advanced-configuration": {
    demonstrates:
      "One agent per section: a forced `toolChoice`, the Acme system prompt, generation parameters, OpenAI and Anthropic `providerOptions`, `overridableProperties` from the provider's `properties`, system/developer message forwarding, and `urlDownload` validation at construction.",
    tryIt: {
      prompts: ["toolChoice → Say hello.", "system prompt → Who do you work for?", "forward system/developer → click each button", "overridableProperties → Tell me your name and the rule you were given."],
      pass: "searchDocs is forced; the agent works for Acme; PELICAN and HERON come back; the side panel lists which urlDownload options throw.",
      fail: "overridableProperties: the reply ignores the `prompt` override (see below).",
    },
    demoFiles: [demo("/built-in-agent/advanced-configuration"), `${D}/advanced/ForwardingControls.vue`, `${D}/model-selection/OverrideProvider.vue`],
    sources: [backend("Agents", [`${A}/models.ts`])],
    callouts: [
      { tone: "error", title: "`prompt` is not overridable", body: "The page lists `prompt` among the overridable properties and the `OverridableProperty` type includes it, but BuiltInAgent (1.89.0 and 1.90.0) checks every other key and never `prompt`. A browser-supplied prompt is silently ignored. `model` and `temperature` overrides do apply." },
      { tone: "info", title: "Provider limits", body: "gpt-6-luna is a reasoning model: the AI SDK warns that `temperature` is unsupported, and `stopSequences: [\"END\"]` has no effect. The page says unsupported parameters are ignored, so this matches." },
    ],
  },

  "/multi-agent/subagents": {
    demonstrates:
      "The doc's research / writing / critique sub-agent tools (`buildSubagentTools`) under a TanStack supervisor, with a log that renders `state.delegations`, the slot the page says the agent loop fills with a STATE_DELTA after each delegation.",
    tryIt: { prompts: ["Write a short paragraph about why Vue composables are useful."], pass: "Tool cards for research_agent → writing_agent → critique_agent, entries in the delegation log, then a final paragraph." },
    demoFiles: [demo("/multi-agent/subagents"), `${D}/subagents/DelegationLog.vue`],
    sources: [backend("Supervisor and sub-agent tools", [`${A}/subagents.ts`])],
    callouts: [
      TANSTACK,
      { tone: "warn", title: "What the page leaves out", body: "It imports `openaiText` from `\"../openai-text\"`, a showcase-internal file (replaced by `@tanstack/ai-openai`), and shows neither the supervisor agent nor any frontend code for the delegation log." },
    ],
  },

  "/backend/copilot-runtime": {
    demonstrates:
      "What `GET /info` advertises (the agent-map keys are the only names the frontend can use), the `default` agent, header forwarding to `my_agent` (an `HttpAgent` on :8000) under a `forwardHeaders` deny policy, and the doc's direct `agents__unsafe_dev_only` connection.",
    tryIt: {
      prompts: ["GET /info tab", "Header forwarding → Who are you?", "Direct connection → Who are you?"],
      pass: "The :8000 agent receives `authorization` and `x-tenant-id` but not `x-internal-debug`, `x-acme-trace` or `x-request-id`; the direct chat answers without the runtime.",
      fail: KEY_FAIL,
    },
    demoFiles: [demo("/backend/copilot-runtime"), `${D}/runtime/HeaderForwarding.vue`, `${D}/runtime/DirectAgent.vue`],
    sources: [backend("Runtime and the stand-in remote agent", ["backend/server.ts", "backend/harness/remote-agui-server.ts"])],
    callouts: [{ tone: "info", title: "Next.js samples", body: "The page's setup samples are Next.js route files using `createCopilotRuntimeHandler`; this repo keeps the quickstart's `createCopilotNodeListener`, which the page lists as the plain-Node equivalent." }],
  },

  "/backend/runtime-endpoints": {
    demonstrates:
      "Every documented multi-route endpoint called from the browser with its raw status, the single-route `{ \"method\": \"info\" }` envelope, and the Vue client against a single-route handler, both pinned (`:use-single-endpoint=\"true\"`) and with the transport left to discovery.",
    tryIt: { prompts: ["Routes → Run all", "Single-route tabs → Say hello"], pass: "Statuses match the Doc says column (403 for /threads without identifyUser, 204 inspector-metadata, 400 bad stop body…); both single-route chats answer." },
    demoFiles: [demo("/backend/runtime-endpoints"), `${D}/runtime/EndpointProbe.vue`],
    sources: [backend("Handlers", ["backend/server.ts"])],
    callouts: [{ tone: "info", title: "405, not 404", body: "The page says a multi-route client against a single-route runtime 404s on `GET {basePath}/info`. The single-route Node handler answers 405." }],
  },

  "/backend/custom-agent": {
    demonstrates:
      "Factory mode, one agent per tab of every example: AI SDK, TanStack AI and Custom quick starts, an async factory, With Tools (frontend tools passed through), With Reasoning, With System Prompt / Context / State, and With forwardedProps.",
    tryIt: {
      prompts: ["AI SDK → Say hello in five words.", "With Tools · AI SDK → Change the page color to teal using your tool.", "Context · AI SDK → What is the active workspace?", "Quick Start · TanStack AI → anything"],
      pass: "AI SDK and Custom agents answer; the page color turns teal; the context agent says northstar; the reasoning agent answers 391.",
      fail: "Every TanStack AI agent: no reply (RUN_ERROR, see below).",
    },
    demoFiles: [demo("/backend/custom-agent"), `${D}/routers/RouterHelpers.vue`, `${D}/model-selection/OverrideProvider.vue`],
    sources: [backend("Factory agents", [`${A}/routers.ts`])],
    callouts: [
      TANSTACK,
      { tone: "warn", title: "Other gaps on the page", body: "The forwardedProps section ends with “Forward those preferences from the frontend provider:” and no code; this repo uses the provider's `properties`. The async sample's `openai(\"gpt-6-luna\", { apiKey })` does not type-check on @ai-sdk/openai 3.x (one argument), so it is cast. The Custom quick start fetches a placeholder URL; it points at the harness's streaming endpoint." },
    ],
  },

  "/backend/agent-runner": {
    demonstrates:
      "The doc's `MyRunner` (extends InMemoryAgentRunner) with the bounded limits as the main runner; a second run on a busy thread (default `throw` vs `onConcurrentRun: \"supersede\"`), stopping a run, and `SqliteAgentRunner` with `dbPath: ./data/threads.db`.",
    tryIt: { prompts: ["Runner checks → Run all checks", "SQLite chat → send a message, restart the backend, reload"], pass: "“Thread already running” on the main runtime; supersede lets run #2 finish 6 ticks; SQLite read routes answer 422; MyRunner counters rise." },
    demoFiles: [demo("/backend/agent-runner"), `${D}/runtime/RunnerProbe.vue`],
    sources: [backend("Runners", [`${A}/runtime.ts`, "backend/server.ts"])],
    callouts: [{ tone: "info", title: "422 message", body: "The SQLite read routes return 422 as documented, but the body says “Missing CopilotKitIntelligence configuration”, which is misleading for a runner that simply keeps no local store." }],
  },

  "/backend/ag-ui": {
    demonstrates:
      "`agent.subscribe` with every callback in the doc's table (the tally shows which fired), the proxy pattern (the frontend holds a `ProxiedCopilotRuntimeAgent`), and the doc's `my_agent: new HttpAgent({ url: \"http://localhost:8000/\" })` registered on the runtime.",
    tryIt: { prompts: ["default → Say hello in five words.", "my_agent → Who are you?", "server-tools → What is the weather in Paris?"], pass: "Run, text and message callbacks fire; the tool-call callbacks fire for server-tools; my_agent answers from :8000.", fail: KEY_FAIL },
    demoFiles: [demo("/backend/ag-ui"), "frontend/src/components/EventLog.vue"],
    sources: [backend("The HttpAgent and the remote server", [`${A}/runtime.ts`, "backend/harness/remote-agui-server.ts"])],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces, Vue tab, built in frontend-genui/.
  "/generative-ui/components": {
    demonstrates:
      "The page's Vue tab as written: `server.ts` (BuiltInAgent factory mode, TanStack AI, `openaiText(\"gpt-6-luna\")`, passing on `tools` and `systemPrompts`), `main.ts` with the stylesheet and the chart and map plugins, and `App.vue` with `CopilotKitProvider :generativeUI=\"{ ui: standardUI }\"` around `CopilotChat`.",
    tryIt: {
      prompts: ["Compare the Starter, Team, and Enterprise plans in a table"],
      pass: "A table component renders in the agent's reply, filling in while it streams.",
      fail: "A plain text or markdown answer, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components"), "frontend-genui/src/App.vue", "frontend-genui/src/main.ts"],
    sources: [backend("The page's runtime (frontend-genui/server.ts)", ["frontend-genui/server.ts"])],
    callouts: [
      {
        tone: "info",
        title: "Runs as its own app",
        body: "The tab's main.ts and App.vue are a whole app, so they run alone in `frontend-genui/` (Vite :5181) with the page's own `server.ts` (:8482; doc: 8200). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/surfaces": {
    demonstrates:
      "Page targets with `GenerativeUISurface`: `featured` (shopUI, only ProductGrid/ProductCard, the app's row as the default-slot fallback), `recommendations-<id>`, and `sidebar-notes` without auto-scroll, under the error-boundary provider (RetryFallback + onError).",
    tryIt: {
      prompts: ["Show three running shoes under $100 in the Featured Products row (make up names, prices and image URLs)"],
      pass: "A ProductGrid of ProductCards replaces the app's row in Featured Products.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/surfaces"), "frontend-genui/src/pages/surfaces/components/FeaturedProducts.vue", "frontend-genui/src/pages/surfaces/Providers.vue", "frontend-genui/src/pages/surfaces/SurfacesDemo.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/surfaces) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/catalogs": {
    demonstrates:
      "`createGenerativeUI` with SFC components (ProductGrid, ProductCard), combined catalogs (`extends`), zod vs Valibot props, and `exportA2UICatalog` (shown in the browser in place of `fs.writeFileSync`).",
    tryIt: {
      prompts: ["Show me three running shoes in a product grid"],
      pass: "A ProductGrid with ProductCards renders in the reply.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/catalogs"), "frontend-genui/src/pages/catalogs/shop-ui.ts", "frontend-genui/src/pages/catalogs/components/ProductGrid.vue", "frontend-genui/src/pages/catalogs/components/ProductCard.vue", "frontend-genui/src/pages/catalogs/ExportView.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/catalogs) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/standard-catalog": {
    demonstrates:
      "`standardUI` as it is, `extends` with your own component, `omit`, and `overrides` (Card → MyCard).",
    tryIt: {
      prompts: ["Build a pricing configurator: a seats slider, an annual-billing checkbox and the computed total"],
      pass: "Standard components (slider, checkbox, text) render in the reply.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/standard-catalog"), "frontend-genui/src/pages/standard-catalog/Providers.vue", "frontend-genui/src/pages/standard-catalog/extends.ts", "frontend-genui/src/pages/standard-catalog/omit.ts", "frontend-genui/src/pages/standard-catalog/overrides.ts"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/standard-catalog) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/state-and-actions": {
    demonstrates:
      "`state` + `bind` with `useGenerativeUIState`, `functions` with `useGenerativeUIFunction`, an event sent to the agent (onChoose), and a writable prop via `defineModel`.",
    tryIt: {
      prompts: ["Show a ProductCard for productId p1 named Trail Runner"],
      pass: "A ProductCard renders with In cart bound to the app cart; adding p1 from the app updates it.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/state-and-actions"), "frontend-genui/src/pages/state-and-actions/state/shop-ui.ts", "frontend-genui/src/pages/state-and-actions/state/CartState.vue", "frontend-genui/src/pages/state-and-actions/functions/CartActions.vue", "frontend-genui/src/pages/state-and-actions/functions/components/ProductCard.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/state-and-actions) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/theming": {
    demonstrates:
      "The `theme` option (accent, font, radius), a typed `GenerativeUITheme`, per-mode colors, `mapStyle`, and CSS variables on `.a2ui-surface`.",
    tryIt: {
      prompts: ["Show a card with a slider for seats, a checkbox and a primary button"],
      pass: "The surface uses the amber accent (#d97706).",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/theming"), "frontend-genui/src/pages/theming/Providers.vue", "frontend-genui/src/pages/theming/theme.ts", "frontend-genui/src/pages/theming/demos/DarkDemo.vue", "frontend-genui/src/pages/theming/theming.css"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/theming) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/transports": {
    demonstrates:
      "Tool transport (default), markdown transport, `agentIds`, and the runtime option `generativeUI: true` (backend/server.ts).",
    tryIt: {
      prompts: ["Compare the Starter ($9), Team ($29) and Enterprise ($99) plans in a table"],
      pass: "A table component renders in the reply.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/transports"), "frontend-genui/src/pages/transports/ToolTransport.vue", "frontend-genui/src/pages/transports/MarkdownTransport.vue", "frontend-genui/src/pages/transports/OnlySomeAgents.vue", "frontend-genui/src/pages/transports/RuntimeTrue.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/transports) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/markdown-mode": {
    demonstrates:
      "`transport: 'markdown'`: the agent writes ```a2ui blocks that render as surfaces in the reply or in a page target; `sendContext: false`.",
    tryIt: {
      prompts: ["Give me a plan estimator with a seats slider and the monthly price"],
      pass: "A surface renders inside the reply text.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/markdown-mode"), "frontend-genui/src/pages/markdown-mode/App.vue", "frontend-genui/src/pages/markdown-mode/demos/TargetDemo.vue", "frontend-genui/src/pages/markdown-mode/demos/OwnPromptDemo.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/markdown-mode) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
  // ADDED 2026-12-08 (owner's request): Components and surfaces sub-page, Vue tab, built in frontend-genui/.
  "/generative-ui/components/from-a2ui": {
    demonstrates:
      "The \"After\" provider with the converted flights catalog (standardUI + Airport + Arrow).",
    tryIt: {
      prompts: ["Show my flight from SFO (San Francisco) to JFK (New York): two Airports with an Arrow between them, in a Row"],
      pass: "Two Airport components with an Arrow between them render in the reply.",
      fail: "No surface, an error, or no reply.",
    },
    demoFiles: [demo("/generative-ui/components/from-a2ui"), "frontend-genui/src/pages/from-a2ui/app-ui.ts", "frontend-genui/src/pages/from-a2ui/AfterDemo.vue"],
    callouts: [
      {
        tone: "info",
        title: "Runs in frontend-genui/",
        body: "The sub-pages run in `frontend-genui/` (Vite :5181/from-a2ui) next to the Components and surfaces page; their `runtime-url=\"/api/copilotkit\"` is proxied to `backend/server.ts` (:8480). The demo link forwards there.",
      },
    ],
  },
};
