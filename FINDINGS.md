# Findings: CopilotKit docs, Built-in Agent + Vue

Open doc defects for https://docs.copilotkit.ai/vue/built-in-agent (Vue selected, no agent backend, so the agent is CopilotKit's `BuiltInAgent`), found by following each page verbatim in this harness. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings.

Stack: `@copilotkit/vue` 1.92.0, `@copilotkit/runtime` 1.92.0, `@copilotkit/sqlite-runner` 1.92.0, `@ag-ui/client` 1.0.5, `vue` 3.5.47, `@tanstack/ai` 1.11.0 · `BuiltInAgent`, model `openai:gpt-6-luna` · Node 24.19.0, npm 11.17.0 · Microsoft Windows 11 Pro · docs snapshot in `doc-snapshot/`. CI installs npm `latest` CopilotKit / AG-UI each run.

## Dev blockers (seen with `vite` and normal use of the page)

### [Sub-agents](https://docs.copilotkit.ai/vue/built-in-agent/multi-agent/subagents)
**#1 Code missing in the docs; the sub-agent sample cannot run as published.**
- **Doc:** imports `openaiText` from `"../openai-text"` (showcase-internal), shows no supervisor and no frontend code, and calls TanStack `chat()` without a `threadId`.
- **Result:** the supervisor fails (`@tanstack/ai` 1.x requires `threadId`); nothing is delegated and `state.delegations` stays empty. Team QA doc: ❌ "Code missing in docs".

### [Render agent state in your app](https://docs.copilotkit.ai/vue/built-in-agent/shared-state/rendering-in-app)
**#3 Following the page, the agent cannot update the canvas state.**
**Doc:** `Canvas.vue` (useAgent + `agent.value.state`) beside `<CopilotChat />` on the default agent, then "Ask the agent to mark the prototype item as done."
**Result:** the canvas renders the UI-owned initialState, but after "Mark the prototype item as done." the run finishes with no reply and `data-done` stays `false` (CI probe 2026-12-07, 2 runs). The page gives no backend for the Built-in Agent.

### [Tool Call Rendering](https://docs.copilotkit.ai/vue/generative-ui/tool-rendering)
**#4 doc backend (TanStack weather tool): the doc backend never called its tool: chat…**
- **Result:** the CI recording failed on 2026-12-07 (run 47824796797); previously ✅, set ❌ by the owner.

### [Threads Drawer](https://docs.copilotkit.ai/vue/prebuilt-components/copilot-threads-drawer)
**#5 Drawer + chat: no locked view: without a Threads license the drawer never leaves…**
- **Result:** the CI recording failed on 2026-12-07 (run 47824796797); previously ✅, set ❌ by the owner.

### [Model Selection](https://docs.copilotkit.ai/vue/model-selection)
**#6 The agent run finished with nothing rendered (8s in): no assistant message or UI…**
- **Result:** the CI recording failed on 2026-12-07 (run 47824796797); previously ✅, set ❌ by the owner.

### [Components and surfaces](https://docs.copilotkit.ai/generative-ui/components)
**#7 Every run fails with "chat() needs a threadId": no table, no reply.**
- **Doc:** Vue tab, step 2: `server.ts` with `chat({ adapter: openaiText("gpt-6-luna"), messages, systemPrompts, tools, abortController })`, after `npm install @copilotkit/vue @copilotkit/runtime @tanstack/ai @tanstack/ai-openai`; step 4 prompt "Compare the Starter, Team, and Enterprise plans in a table".
- **Result:** the runtime logs `Agent execution failed: Error: chat() needs a threadId. Pass a non-empty string, for example the id of the conversation.` (`@tanstack/ai` 1.11.0 requires `threadId`; the page's `chat()` passes none). The chat shows the user message and nothing else (probe, two runs).
- The page is in the React sidebar; its Vue tab runs as its own Vite app (`frontend-genui/`, :5181, runtime :8482).

### [Pausing the Agent for Input](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/useInterrupt)
**#8 The page's useInterrupt panel never appears: the Built-in Agent never emits an interrupt.**
- **Doc:** `src/components/ApprovalPanel.vue` with `useInterrupt({ renderInChat: false })` and Approve / Cancel buttons; the page's own callout says "On the Built-in Agent, interrupts are temporarily unavailable" and points to `useHumanInTheLoop`.
- **Result:** with the panel beside `<CopilotChat />` on the default BuiltInAgent, a request that needs approval ("Pay invoice INV-1042 … needs my approval first") finishes with no interrupt outcome (only "Thought for a few seconds", or a text reply saying it needs approval); `slotProps` stays empty and no Approve button renders (local probe, two runs). The page gives no Built-in Agent setup that emits one.

### [Headless Interrupts](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/headless)
**#9 The page has no code, and nothing it describes can run on the Built-in Agent.**
- **Doc:** "This page shows how to render the pending request anywhere in your Vue tree", then only a "Use `useHumanInTheLoop` on this framework" callout (interrupts unavailable on the Built-in Agent) and a "When should I use this?" list; no snippet.
- **Result:** with the useInterrupt page's `ApprovalPanel` (`renderInChat: false`) in a side panel outside the chat (ADDED, the only headless API the docs show), the agent answers in text and nothing ever pends (local probe, two runs).

### [Use any model router](https://docs.copilotkit.ai/vue/built-in-agent/backend/custom-agent)
**#10 Every TanStack AI tab fails: "chat() needs a threadId".**
- **Doc:** the TanStack AI tab of Quick Start, With Tools, System Prompt / Context / State and With forwardedProps: `type: "tanstack"` factories calling `chat({ adapter, messages, systemPrompts, … })` without `threadId`.
- **Result:** each run ends in `RUN_ERROR: chat() needs a threadId. Pass a non-empty string, for example the id of the conversation.` (`@tanstack/ai` 1.11.0; all four TanStack agents, two runs each). The AI SDK and Custom tabs work.

## Partial (main feature works, minor defect)

### [Advanced Configuration](https://docs.copilotkit.ai/vue/built-in-agent/advanced-configuration)
**#2 `prompt` is listed as overridable but the override is silently ignored.**
- **Doc:** "Overridable properties" lists `prompt`; the `OverridableProperty` type includes it.
- **Result:** `BuiltInAgent` checks every other key and never `prompt`, so the browser's prompt is dropped; `model` and `temperature` overrides work.

## Minor notes
- [Components and surfaces](https://docs.copilotkit.ai/generative-ui/components) (#7): the Vue tab's optional `npm install chart.js maplibre-gl` installs maplibre-gl 6, but `@copilotkit/vue` 1.91.0 wants the peer `maplibre-gl@^5`; every later `npm install` / `npm ci` stops on ERESOLVE (harness: `frontend-genui/.npmrc` legacy-peer-deps).
- [Surfaces](https://docs.copilotkit.ai/generative-ui/components/surfaces) (Vue tab): `FeaturedProducts.vue` and the recommendations target import `Product` from `../product`, which the page never shows, and `./ProductRow.vue` (never shown) and `../shop-ui` (the Catalogs page's) (ADDED in `frontend-genui/src/pages/surfaces/`, stand-ins in `src/subpages/stand-ins/`).
- [Catalogs](https://docs.copilotkit.ai/generative-ui/components/catalogs) (Vue tab): "Combine catalogs" uses `cartUI`, `Hero` and `z`, never defined or imported; "Export the catalog" writes with Node's `fs` from the same module as the catalog, which a browser app cannot run (the harness shows the JSON instead). Type-only: vue-tsc rejects `exportA2UICatalog(appUI)` for a catalog of SFCs (TS2345, `Component` is not `GenerativeUIAnyComponent`); it runs.
- [Standard catalog](https://docs.copilotkit.ai/generative-ui/components/standard-catalog) (Vue tab): "Add your own components" uses `ProductCard` and `productSchema`, never defined (stand-ins ADDED).
- [State and actions](https://docs.copilotkit.ai/generative-ui/components/state-and-actions) (Vue tab): the `src/shop-ui.ts` snippets have no imports; `./cart-store` and the state example's `ProductCard` SFC are never shown (only its `defineProps` line).
- [Adopt from A2UI](https://docs.copilotkit.ai/generative-ui/components/from-a2ui) (Vue tab): the "After" catalog uses `z`, `Airport` and `Arrow` without importing or defining them (in the browser: `ReferenceError: Airport is not defined`); with the import and two small components ADDED it works (local probes 2/2).
- Threads Drawer: without a license key the drawer stays on "Loading threads…" instead of the documented locked view (licensed path works per the team QA doc).
- Tool Call Rendering: the doc's TanStack backend tool is named `weather` while every renderer targets `get_weather`; the renderers are exercised against a harness `defineTool` agent.
- Published types reject some doc samples (`labels` on Slots, `useHumanInTheLoop` / `useRenderTool` component props); they work at runtime and are cast with a comment.
- [Runtime HTTP endpoints](https://docs.copilotkit.ai/vue/built-in-agent/backend/runtime-endpoints): a multi-route `GET /info` against the single-route handler answers 405, not the documented 404.
- HARNESS: ports remapped (runtime 8480, doc 8200 via `PORT`; stand-in AG-UI agent 8481, doc 8000; Vite 5180, doc 5173 via `--port`).
