# CopilotKit + Vue Test Suite

A Vue 3 app with one working test page for every page of the CopilotKit **Vue › Built-in Agent** docs, a local Copilot Runtime running `BuiltInAgent`, and an autorecorder that turns every page into a demo video.

**Doc sync:** 2026-11-20 against [docs.copilotkit.ai/vue/built-in-agent](https://docs.copilotkit.ai/vue/built-in-agent) · **Packages:** `@copilotkit/vue` 1.90.0, `@copilotkit/runtime` 1.90.0, `@copilotkit/sqlite-runner` 1.90.0, `@ag-ui/client` 1.0.5 (statuses re-recorded on 1.90.0 on 2026-11-23, see [§13](#13-autorecorder)) · **Status:** 16 ✅ · 3 ⚠️ · 2 ❌ · 1 🔑 · 2 📘 · 8 ⛔ not in Vue docs (see [§8](#8-testing-checklist--current-status))

---

## 1. Overview

`@copilotkit/vue` is CopilotKit's Vue 3 frontend: components such as `CopilotChat` and composables such as `useAgent`, `useFrontendTool` and `useThreads`. It talks to a Copilot Runtime over the AG-UI protocol. This repo is a QA harness for the Vue docs written for CopilotKit's own **Built-in Agent** ([docs.copilotkit.ai/vue/built-in-agent](https://docs.copilotkit.ai/vue/built-in-agent)). Every page in that doc tree's sidebar that was on the requested checklist gets a route:

- **`/<route>`**, the notes page: what it demonstrates, what to try, pass/fail criteria, doc-vs-package callouts, and the exact source files behind it, read from the repo and syntax-highlighted.
- **`/<route>/demo-chat`**, the live demo: chrome-free and full-height, meant to be used or screen-recorded.

Where the package does not behave as documented, the page stays broken on purpose and the gap is recorded ([§9](#9-known-issues--doc-vs-implementation-discrepancies)).

## 2. Architecture

```
 Browser (Vite :5173)                    Node (tsx :8200)                              Model providers
┌────────────────────────┐ HTTP + SSE  ┌────────────────────────────────────────┐    ┌──────────────┐
│ Vue 3 + vue-router     │ AG-UI       │ /api/copilotkit            main runtime │──▶ │ OpenAI       │
│ Tailwind v4 · Shiki    │───────────▶ │   MyRunner (bounded InMemoryAgentRunner)│    │ Anthropic    │
│ <CopilotKitProvider>   │◀─────────── │   ~45 BuiltInAgents (config + factory)  │    │ Google, …    │
│  ├─ /<route>      notes│ cors: true  │ /api/copilotkit-single     single-route │    └──────────────┘
│  └─ /<route>/demo-chat │             │ /api/copilotkit-supersede  supersede    │
└────────────────────────┘             │ /api/copilotkit-sqlite     SQLite runner│──▶ ./backend/data/threads.db
          ▲                            │ /mcp/staging, /mcp/production  local MCP │
          │                            │ /harness/*                 test probes  │
          │                            └────────────────────────────────────────┘
          │                            Node :8000  stand-in remote AG-UI agent (HttpAgent target)
          └── autorecorder/ (Playwright + installed Chrome): doc page → simulated VS Code → demo
```

- **Frontend:** Vue 3 + Vite + TypeScript + vue-router + Tailwind v4, as the Vue quickstart prescribes (`npm create vue@latest`), not Next.js. One root `CopilotKitProvider` in `src/App.vue` points at the runtime. Demos that test provider props (`properties`, `headers`, `agents__unsafe_dev_only`, `use-single-endpoint`, a different runtime URL) and the quickstart's own `App.vue` mount a provider of their own.
- **Backend:** Node 20+ / TypeScript run with `tsx`: a plain `node:http` server with `createCopilotNodeListener`, exactly the quickstart's shape. No Python.
- **Agents** (`backend/agents/`): one file per doc area. The doc samples' agent ids are used where they give one (`default`, `my-agent`, `support`, `workspace`, `my_agent`); otherwise there is one agent per sample (`model-*`, `adv-*`, `router-*`, …). The Home page lists them all.
- **Harness extras** (`backend/harness/`), never CopilotKit code: two local MCP servers standing in for the doc's placeholder URLs, a stand-in AG-UI server on :8000 for `new HttpAgent({ url: "http://localhost:8000/" })`, and read-only `/harness/*` probes the test pages poll.

## 3. Prerequisites

| Tool | Version used |
| --- | --- |
| Node.js | 20+ (verified on 24.19.0) |
| npm | 10+ (verified on 11.17.0) |
| Google Chrome | any current version (used by the autorecorder) |

Keys and accounts:

- **`OPENAI_API_KEY`**: required. Every doc sample uses `openai:gpt-6-luna`.
- `ANTHROPIC_API_KEY`: Model Selection, Advanced Configuration and the reasoning factories.
- `GOOGLE_API_KEY`, `MINIMAX_API_KEY`, `OPENROUTER_API_KEY`: one Model Selection agent each. Optional.
- **CopilotKit Intelligence** (license key + `CPK_INTELLIGENCE_API_KEY`): only for the two Threads pages. Without it you test the unlicensed behaviour.

## 4. Setup

```bash
git clone <this-repo-url> CPK-Built-In-Agent-Vue
cd CPK-Built-In-Agent-Vue
npm run install:all          # root + backend + frontend
cp .env.example .env         # or put backend variables in backend/.env
```

The backend reads `backend/.env` first, then the root `.env`. The frontend reads the root `.env`; only `VITE_*` variables reach the browser. `better-sqlite3` ships prebuilt binaries; if npm's install-script policy blocks it, run `npm approve-scripts better-sqlite3` in `backend/`.

| Variable | Used by | What it does |
| --- | --- | --- |
| `OPENAI_API_KEY` | backend | Key for `openai:gpt-6-luna`, used by nearly every agent. |
| `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`, `MINIMAX_API_KEY`, `OPENROUTER_API_KEY` | backend | One Model Selection / Advanced Configuration agent each. |
| `MY_OPENAI_KEY` | backend | Model Selection's `apiKey: process.env.MY_OPENAI_KEY` sample. Unset = falls back to `OPENAI_API_KEY`. |
| `PORT` | backend | Runtime port. Default **8200**. The stand-in AG-UI agent always uses **8000**. |
| `CUSTOM_LLM_URL` | backend | The plain-text LLM the factory page's Custom quick start fetches. Empty = the harness's `/harness/echo-llm`. |
| `VITE_RUNTIME_URL` | frontend | Runtime endpoint. Default `http://localhost:8200/api/copilotkit`. |
| `VITE_COPILOTKIT_PUBLIC_LICENSE_KEY` | frontend | Only for the Threads pages. Empty = unlicensed. |

## 5. Running the project

```bash
npm run dev            # both, via concurrently
# or separately:
npm run dev:backend    # tsx watch server.ts
npm run dev:frontend   # vite
```

A successful start looks like this:

```
[runtime] Copilot Runtime listening at http://localhost:8200/api/copilotkit
[runtime]   also:              http://localhost:8200/api/copilotkit-single
[runtime]   also:              http://localhost:8200/api/copilotkit-supersede
[runtime]   also:              http://localhost:8200/api/copilotkit-sqlite
[runtime]   model:             openai:gpt-6-luna
[runtime]   OPENAI_API_KEY     set
[runtime]   remote AG-UI agent: http://localhost:8000/
[vue]       VITE v8.x  ready in … ms  ➜  Local: http://localhost:5173/
```

The runtime also prints a telemetry notice and a warning that thread listing needs `identifyUser`. Both are expected ([§9](#9-known-issues--doc-vs-implementation-discrepancies)).

Open **http://localhost:5173**. The Introduction page probes `/api/copilotkit/info` and lists every agent. If :8200 is taken, start the backend with `PORT=8210` and the frontend with `VITE_RUNTIME_URL=http://localhost:8210/api/copilotkit` (this is how the 2026-11-20 run was done). Other scripts: `npm run typecheck`, `npm run build`.

## 6. Using the app

- **Sidebar:** mirrors the doc sidebar's groups (Basics, Generative UI, Interactivity, Agent capabilities, Backend) and folders. The dot is the status: green working, amber partial, red broken, violet untested, grey not in the Vue docs. **Status overview** lists every page in one table.
- **Notes page:** title, status pill, summary, **Open demo ↗**, **Doc page being tested ↗**. Then **What it demonstrates** with a **Try it** box, doc-vs-package callouts, and the source panels (this repo's files, verbatim).
- **Demo pages:** pages with several doc samples have tabs (one sample each, mounted only while active) or agent buttons (one runtime agent per sample). Lines and panels marked *harness* are test instrumentation, not doc code.
- **Errors** reported through `onError` appear as a red box under the route header. The **Inspector** button in a corner is CopilotKit's dev overlay.

## 7. What to expect — walkthrough per section

Every demo is at `<route>/demo-chat`. Its notes page has the exact prompts; these are the ones the autorecorder uses ([§13](#13-autorecorder)).

| Route | Try | ✅ Success | ❌ Failure / known gap |
| --- | --- | --- | --- |
| `/quickstart` | *Can you tell me a joke?* | Streamed reply from `default`. | No reply: no key, or the runtime is down. |
| `/prebuilt-components` | Summarize pill, then one prompt per tab | The pill shows on the empty chat; Chat, Sidebar and Popup continue one conversation. | — |
| `/custom-look-and-feel/slots` | Every tab | Welcome card submits; Reviewed badge; amber disclaimer; grey rounded list; dashed outline; text-only CustomMessageView; 👍 Helpful; Copy response (counter 1×); custom placeholder. | — |
| `/custom-look-and-feel/headless-ui` | *Say hello in five words.* in both tabs | Minimal: plain text articles, “Thinking…”. Complete: markdown inside bubbles. | — |
| `/threads/drawer` | Prompt; New conversation; controlled tab | New conversation → welcome screen; controlled thread id changes. | **Unlicensed: “Loading threads…” forever** instead of the documented locked view. |
| `/threads/headless` | Any prompt | With Intelligence: thread rows, switch/rename/archive/delete. | Without: empty list (status line shows `error`). |
| `/frontend-tools` | *Show only sev1 incidents.* | “Current filter: sev1”, then “all”. | — |
| `/generative-ui/tool-based` | *Show a weather card for Paris: 18 degrees, sunny.* | Blue WeatherCard in the chat. | The doc's bare *weather in Paris?* usually gets a refusal, not a card. |
| `/generative-ui/tool-rendering` | Harness backend, each tab | Status card; dark BrandedToolCard; WeatherToolCard for get_weather + default card for get_air_quality. | **Doc backend: RUN_ERROR, no tool call** (TanStack `threadId`). |
| `/shared-state` | *Add two notes…*, then **Prefer concise answers** | Notes appear; raw state shows `tone: concise`; seeded `todos` present. | — |
| `/shared-state/agent-readonly` | *Which workspace is active?* | “northstar”. | — |
| `/human-in-the-loop` | *Schedule a meeting with Alex…*, click **Tomorrow at 09:00** | Amber picker, then the agent confirms 09:00. | — |
| `/human-in-the-loop/useInterrupt` | *Pay invoice INV-1042… needs my approval first.* | The ApprovalPanel above the chat shows Approve / Cancel. | **No interrupt is ever emitted; the panel never renders** (FINDINGS.md #8). |
| `/human-in-the-loop/headless` | Same prompt | The side panel shows the pending request. | **Page has no code; nothing pends** (FINDINGS.md #9). |
| `/built-in-agent/server-tools` | The four prompts | Tool cards; 72 °F sunny; frontend getWeather counter stays 0×; error relayed; placeholder result. | — |
| `/built-in-agent/mcp-servers` | Each agent button | `production_search`, own `getUser`, `search` via mcpClients; side panel shows which server got each call. | — |
| `/built-in-agent/model-selection` | *Which company trained you?* per agent | A reply from every agent with a key. | Google (no credits), MiniMax, OpenRouter: RUN_ERROR. |
| `/built-in-agent/advanced-configuration` | Each agent button | searchDocs forced; Acme; PELICAN; HERON; urlDownload table. | **`prompt` override ignored** (Zorblax never appears). |
| `/multi-agent/subagents` | *Write a short paragraph…* | Delegations, log entries, final answer. | **RUN_ERROR, nothing delegated** (TanStack `threadId`). |
| `/backend/copilot-runtime` | Every tab | /info agent keys; header panel shows `authorization`, `x-tenant-id` and none of the denied headers; direct chat answers. | — |
| `/backend/runtime-endpoints` | **Run all**, then both single-route tabs | Statuses as in the “Doc says” column; both chats answer. | `GET /info` on single-route is 405, not 404. |
| `/backend/custom-agent` | Each agent button | AI SDK, Custom, async, tools (page turns teal), context (northstar), reasoning (391), forwardedProps. | **Every TanStack AI agent: RUN_ERROR.** |
| `/backend/agent-runner` | **Run all checks**, then SQLite chat | “Thread already running”; supersede finishes 6 ticks; SQLite reads 422; MyRunner counters rise. | — |
| `/backend/ag-ui` | Each agent button | Callback tally fills; `ProxiedCopilotRuntimeAgent`; tool callbacks on server-tools. | — |

## 8. Testing checklist / current status

Legend: ✅ Working (exercised end to end) · ⚠️ Partial · ❌ Broken · 🔑 Untested (needs a paid service or optional config) · 📘 Reference · ⛔ Not in the Vue docs.
Every ✅ was verified on 2026-11-20 by the autorecorder against a live `openai:gpt-6-luna` runtime, with each page's own DOM evidence required, not just a reply. Generated from `frontend/src/lib/nav-config.ts`, the same data the sidebar and Status page use.

| Doc page | Route | Status | Notes |
| --- | --- | --- | --- |
| **Getting Started** | | | |
| [Introduction](https://docs.copilotkit.ai/vue/built-in-agent) | `/` | 📘 | What this harness covers, the agents the runtime registers, and a runtime connection check. |
| [Quickstart](https://docs.copilotkit.ai/vue/built-in-agent) | `/quickstart` · [demo](http://localhost:5173/quickstart/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: streamed reply from the default agent. |
| **Basics** | | | |
| [Chat › Prebuilt Components](https://docs.copilotkit.ai/vue/built-in-agent/prebuilt-components) | `/prebuilt-components` · [demo](http://localhost:5173/prebuilt-components/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: Summarize suggestion shown; all three surfaces answer and share the conversation. |
| [Chat › Custom Look and Feel › CSS Customization](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/css) | `/custom-look-and-feel/css` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| [Chat › Custom Look and Feel › Slots (Subcomponents)](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/slots) | `/custom-look-and-feel/slots` · [demo](http://localhost:5173/custom-look-and-feel/slots/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: all 9 samples render (welcome screen, Reviewed badge, disclaimer, classes, props, custom view, 2- and 3-level nesting, labels). The labels sample needs a type cast. |
| [Chat › Custom Look and Feel › Headless UI](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/headless-ui) | `/custom-look-and-feel/headless-ui` · [demo](http://localhost:5173/custom-look-and-feel/headless-ui/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: minimal text chat and the CopilotChatMessageView composition. |
| [Chat › Multimodal Attachments](https://docs.copilotkit.ai/vue/built-in-agent/multimodal-attachments) | `/multimodal-attachments` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| [Chat › Voice](https://docs.copilotkit.ai/vue/built-in-agent/voice) | `/voice` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| [Threads › Threads Drawer](https://docs.copilotkit.ai/vue/built-in-agent/prebuilt-components/copilot-threads-drawer) | `/threads/drawer` · [demo](http://localhost:5173/threads/drawer/demo-chat) | ❌ | Without a license the drawer stays on “Loading threads…” instead of the documented locked view. New conversation and the controlled thread id work. Licensed path untested (needs Intelligence). |
| [Threads › Headless Threads](https://docs.copilotkit.ai/vue/built-in-agent/headless-threads) | `/threads/headless` · [demo](http://localhost:5173/threads/headless/demo-chat) | 🔑 | Needs an Intelligence-connected runtime (CPK_INTELLIGENCE_API_KEY); without one the list cannot fill. |
| [Frontend Tools](https://docs.copilotkit.ai/vue/built-in-agent/frontend-tools) | `/frontend-tools` · [demo](http://localhost:5173/frontend-tools/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: filter_incidents ran in the browser (sev1, then all). |
| **Generative UI** | | | |
| [Overview](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui) | `/generative-ui` | ⛔ | Probe: 308 → /vue/built-in-agent/generative-ui/tool-based (no overview page) |
| [Controlled › Components as Tools](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-based) | `/generative-ui/tool-based` · [demo](http://localhost:5173/generative-ui/tool-based/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: WeatherCard rendered by show_weather. With the doc's bare question gpt-6-luna usually declines to invent weather values. |
| [Controlled › Tool Call Rendering](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-rendering) | `/generative-ui/tool-rendering` · [demo](http://localhost:5173/generative-ui/tool-rendering/demo-chat) | ⚠️ | All three frontend renderer patterns work against a defineTool get_weather. The doc's TanStack backend fails (chat() needs a threadId) and names its tool weather, not get_weather. |
| [Declarative › A2UI](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/a2ui) | `/generative-ui/a2ui` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| [Declarative › A2UI › Dynamic Schema A2UI](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/a2ui/dynamic-schema) | `/generative-ui/a2ui/dynamic-schema` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| [Declarative › A2UI › Fixed Schema A2UI](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/a2ui/fixed-schema) | `/generative-ui/a2ui/fixed-schema` | ⛔ | Probe: 308 → /vue/built-in-agent (.md twin: 404) |
| **Interactivity** | | | |
| [Shared state › Shared State](https://docs.copilotkit.ai/vue/built-in-agent/shared-state) | `/shared-state` · [demo](http://localhost:5173/shared-state/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: seed, agent → app (notes via AGUISendStateDelta) and app → agent (tone) all land. |
| [Shared state › Agent Read-Only Context](https://docs.copilotkit.ai/vue/built-in-agent/shared-state/agent-readonly) | `/shared-state/agent-readonly` · [demo](http://localhost:5173/shared-state/agent-readonly/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: the agent answers northstar from useAgentContext. |
| [Human-in-the-loop › HITL Overview](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop) | `/human-in-the-loop` · [demo](http://localhost:5173/human-in-the-loop/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: TimePickerCard rendered with respond; the run resumed with 09:00. The doc's card needs a type cast. |
| [Human-in-the-loop › Pausing the Agent for Input](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/useInterrupt) | `/human-in-the-loop/useInterrupt` · [demo](http://localhost:5173/human-in-the-loop/useInterrupt/demo-chat) | ❌ | 2026-12-23: the Built-in Agent never emits an interrupt (the page says so); the useInterrupt panel never renders. |
| [Human-in-the-loop › Headless Interrupts](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/headless) | `/human-in-the-loop/headless` · [demo](http://localhost:5173/human-in-the-loop/headless/demo-chat) | ❌ | 2026-12-23: the page has no code, and no interrupt ever pends. |
| **Agent capabilities** | | | |
| [Built-in Agent › Server Tools](https://docs.copilotkit.ai/vue/built-in-agent/server-tools) | `/built-in-agent/server-tools` · [demo](http://localhost:5173/built-in-agent/server-tools/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: single and chained tools, thrown error relayed, server tool wins the getWeather collision. |
| [Built-in Agent › MCP Servers](https://docs.copilotkit.ai/vue/built-in-agent/mcp-servers) | `/built-in-agent/mcp-servers` · [demo](http://localhost:5173/built-in-agent/mcp-servers/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: staging_/production_ prefixes, own getUser keeps its name, cached mcpClients, offline server skipped. SSE transport untested. |
| [Built-in Agent › Model Selection](https://docs.copilotkit.ai/vue/built-in-agent/model-selection) | `/built-in-agent/model-selection` · [demo](http://localhost:5173/built-in-agent/model-selection/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: OpenAI (colon and slash), Anthropic, AI SDK instance, provider.chat() and properties → forwardedProps.model. Google (no credits), MiniMax and OpenRouter (no key) untested. |
| [Built-in Agent › Advanced Configuration](https://docs.copilotkit.ai/vue/built-in-agent/advanced-configuration) | `/built-in-agent/advanced-configuration` · [demo](http://localhost:5173/built-in-agent/advanced-configuration/demo-chat) | ⚠️ | toolChoice, prompt, providerOptions, message forwarding, urlDownload validation and model/temperature overrides work. A `prompt` override is silently ignored, though the doc lists it as overridable. |
| [Sub-agents](https://docs.copilotkit.ai/vue/built-in-agent/multi-agent/subagents) | `/multi-agent/subagents` · [demo](http://localhost:5173/multi-agent/subagents/demo-chat) | ❌ | The doc's TanStack supervisor fails: chat() needs a threadId (@tanstack/ai 1.x). Nothing is delegated and state.delegations stays empty. |
| **Backend** | | | |
| [Runtime › Copilot Runtime](https://docs.copilotkit.ai/vue/built-in-agent/backend/copilot-runtime) | `/backend/copilot-runtime` · [demo](http://localhost:5173/backend/copilot-runtime/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: /info keys, default agent, header forwarding under the deny policy, direct agents__unsafe_dev_only connection. |
| [Runtime › Runtime HTTP endpoints](https://docs.copilotkit.ai/vue/built-in-agent/backend/runtime-endpoints) | `/backend/runtime-endpoints` · [demo](http://localhost:5173/backend/runtime-endpoints/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: every route answers as documented and the Vue client works against single-route, pinned and discovered. GET /info on single-route is 405 (doc: 404). |
| [Runtime › Use any model router](https://docs.copilotkit.ai/vue/built-in-agent/backend/custom-agent) | `/backend/custom-agent` · [demo](http://localhost:5173/backend/custom-agent/demo-chat) | ❌ | AI SDK and Custom factories work (tools, context, reasoning, forwardedProps, async). Every TanStack AI factory fails: chat() needs a threadId. |
| [Runtime › AgentRunner and persistence](https://docs.copilotkit.ai/vue/built-in-agent/backend/agent-runner) | `/backend/agent-runner` · [demo](http://localhost:5173/backend/agent-runner/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: Thread already running by default, supersede finishes the new run, stop works, SQLite read routes 422, SQLite chat answers. |
| [Runtime › Connect AG-UI agents](https://docs.copilotkit.ai/vue/built-in-agent/backend/ag-ui) | `/backend/ag-ui` · [demo](http://localhost:5173/backend/ag-ui/demo-chat) | ✅ | Verified 2026-11-20 by the autorecorder against a live model: every run/text/message/tool callback fires; frontend holds a ProxiedCopilotRuntimeAgent; HttpAgent on :8000 answers. |
| [Runtime › Authentication](https://docs.copilotkit.ai/vue/built-in-agent/auth) | `/backend/authentication` | ⛔ | Probe 2026-12-23: 308 → /vue/built-in-agent (.md twin: 404); not in the Vue sidebar. |
| **Reference** | | | |
| [Known issues & notes](https://docs.copilotkit.ai/vue/built-in-agent/troubleshooting/common-issues) | `/troubleshooting` | 📘 | Every doc-vs-package discrepancy found while building this suite, plus run notes. |

## 9. Known issues / doc-vs-implementation discrepancies

None is patched in the library. The only adaptations are the ones needed to make a sample run at all, each with a comment in the code.

1. **Every TanStack AI sample fails at runtime.** [Use any model router](https://docs.copilotkit.ai/vue/built-in-agent/backend/custom-agent), [Tool Call Rendering](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-rendering) and [Sub-agents](https://docs.copilotkit.ai/vue/built-in-agent/multi-agent/subagents) call TanStack's `chat()` without `threadId`. `@tanstack/ai` has required it since 1.0.0 (2026-10-22; checked 1.0.0, 1.2.0–1.5.0, 1.7.0), so every run ends in `RUN_ERROR: chat() needs a threadId`. The types reject the calls too; each carries a commented `@ts-expect-error`. `@tanstack/ai-anthropic` 1.2's types also reject the reasoning sample's `thinking` option.
2. **`prompt` is not overridable.** [Advanced Configuration](https://docs.copilotkit.ai/vue/built-in-agent/advanced-configuration#overridable-properties) lists `prompt` among the overridable properties, and the `OverridableProperty` type includes it, but `BuiltInAgent` (1.89.0 and 1.90.0) checks every other key and never `prompt`. The browser's prompt is silently ignored. `model` and `temperature` overrides do apply (a nonexistent `model` reaches OpenAI and errors).
3. **React samples on Vue pages.** The overridable-properties example (Advanced Configuration, referenced from Model Selection) is `<CopilotKitProvider runtimeUrl properties={{…}}>`. [Shared State](https://docs.copilotkit.ai/vue/built-in-agent/shared-state)'s seed step is `app/page.tsx` with `useEffect` and `@copilotkit/react-core/v2`, seeding a `todos` shape unrelated to the page's workspace example. Both are translated to Vue here.
4. **Tool Call Rendering backend vs frontend.** The backend tool is TanStack `weather`, every renderer targets `get_weather`, and the samples render `<CopilotChat />` on `default`, which has no tools. Even if the backend ran, the per-tool renderer could not match it. A harness `defineTool` agent exercises the renderers instead.
5. **Unlicensed Threads Drawer.** [Threads Drawer](https://docs.copilotkit.ai/vue/built-in-agent/prebuilt-components/copilot-threads-drawer#license) says it shows a locked view without a license. In 1.89.0 and 1.90.0 it stays on “Loading threads…”.
6. **Published types reject doc samples** (they work at runtime; each is cast with `as never` and a comment):
   - `labels` on the chat surfaces is typed as the literal default strings (1.89.0 and 1.90.0), so the [Slots](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/slots#labels) sample cannot compile.
   - `useHumanInTheLoop` and `useRenderTool` require a component that accepts every render prop; the doc's `TimePickerCard` and `WeatherToolCard` declare a subset.
   - The factory page's async sample `openai("gpt-6-luna", { apiKey })` does not match `@ai-sdk/openai` 3.x, whose `openai()` takes one argument.
7. **Interrupts.** [HITL Overview](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop) says interrupts are temporarily unavailable on the Built-in Agent, yet `/info` advertises `capabilities.humanInTheLoop.interrupts: true` for every BuiltInAgent.
8. **Sub-agents page gaps.** It imports `openaiText` from `"../openai-text"` (showcase-internal, replaced by `@tanstack/ai-openai`), shows no supervisor and no frontend code, and says the agent loop writes `/delegations` with a STATE_DELTA, which could not be confirmed because of item 1.
9. **Factory page gaps.** The forwardedProps section ends with “Forward those preferences from the frontend provider:” and no code; this repo uses the provider's `properties`. The Custom quick start fetches the placeholder `https://your-llm-api.com/chat`.
10. **Runtime HTTP endpoints.** A multi-route client against a single-route runtime is documented to get 404 on `GET /info`; the single-route Node handler answers **405**. SqliteAgentRunner's read routes answer 422 as documented, but with the body “Missing CopilotKitIntelligence configuration”.
11. **Server Tools, unserializable results.** The client receives the documented `[Unserializable tool result from getCircular]`, but the model's reply quoted `{"name":"diagnostics","self":"[Circular]"}`, so the model did not reason over the placeholder.
12. **Behaviour worth knowing (consistent with the docs):** `gpt-6-luna` ignores `temperature` (AI SDK warning) and `stopSequences` (Advanced Configuration says unsupported parameters are ignored). Agents with the default `maxSteps: 1` end a turn after a state-tool call with no text (Shared State). With the doc's bare “weather in Paris?” prompt, gpt-6-luna usually declines to fill `show_weather` (Components as Tools). Asked who trained it, Claude has answered “Cognigy”, “Cohere” and “Anthropic”, so self-identification is no evidence of routing.
13. **Not in the Vue docs.** CSS Customization, Multimodal Attachments, Voice, A2UI with Dynamic and Fixed Schema, and Authentication are in the sidebar, but their `/vue/built-in-agent/…` URLs 308 to the Vue root (`.md` twin 404). Generative UI Overview 308s to Components as Tools. The CopilotChat, CopilotSidebar, CopilotPopup and Open-close-feedback sub-pages 308 to Prebuilt Components. Full probe log: `docs-snapshot/_probe.md`.
14. **Environment, not CopilotKit:** the Google key used for this run belongs to an account without prepaid credits; MiniMax and OpenRouter had no key. Without `OPENROUTER_API_KEY`, `createOpenAI` falls back to `OPENAI_API_KEY`, which OpenRouter rejects.

## 10. Troubleshooting

From the Built-in Agent [Common Issues](https://docs.copilotkit.ai/vue/built-in-agent/troubleshooting/common-issues) page and the quickstart's troubleshooting list, translated to this repo. The same list is in the app under **Known issues & notes**.

| Symptom | Fix |
| --- | --- |
| Chat renders unstyled | `@copilotkit/vue/styles.css` must be imported once, in `frontend/src/main.ts`. |
| Introduction says the runtime is unreachable | Start the backend; `curl http://localhost:8200/api/copilotkit/info` must return JSON. If :8200 is taken, see §5. |
| CORS errors | Vite and the runtime are different origins; every handler in `backend/server.ts` keeps `cors: true`. Set an explicit origin before deploying. |
| `RUN_ERROR` about a key, credits or authentication | Put the provider key in `backend/.env` and restart the backend. |
| `RUN_ERROR: chat() needs a threadId` | Expected on the TanStack agents (§9.1). |
| The agent answers with an empty message | An unsupported model string, an empty prompt, or a throwing frontend tool; check the runtime log. With `maxSteps: 1` a state-tool-only turn also has no text (§9.12). |
| `POST /agent/:id/connect` returns 404 on page load | The agent id is not registered; compare it with the keys in `/info`. A registered id on InMemoryAgentRunner returns an empty stream. |
| `GET /threads` → 403 | Documented: needs `identifyUser` or `threads: { access: "open" }`. |
| Threads Drawer spins forever | No license (§9.5). |
| `my_agent` (HttpAgent) never replies on Copilot Runtime / Connect AG-UI agents | Another process holds `localhost:8000` (e.g. a Python agent server; `curl -X POST http://localhost:8000/` answering `{"detail":"Not Found"}` gives it away). The backend's remote AG-UI server listens on `::`, so a process bound to `127.0.0.1:8000` wins for `localhost`. Stop it; `/harness/remote-agui` should then count runs. |
| Runtime memory keeps growing | Lower the MyRunner limits in `backend/server.ts`. |
| SQLite history gone after restart | It lives in `backend/data/threads.db`; delete that file to reset it. |

## 11. Project structure

```
CPK-Built-In-Agent-Vue/
├── CLAUDE.md · README.md · .env.example · package.json      (root scripts)
├── docs-snapshot/                 raw .md of every doc page used (2026-11-20) + _probe.md
├── backend/
│   ├── server.ts                  4 runtime handlers, MCP servers, /harness probes, :8200
│   ├── agents/
│   │   ├── index.ts               buildAgents(): every agent id
│   │   ├── basics.ts              default, my-agent, support, workspace (MODEL)
│   │   ├── generative-ui.ts       Tool Call Rendering (TanStack weather + harness get_weather)
│   │   ├── server-tools.ts        Server Tools
│   │   ├── mcp.ts                 MCP Servers (mcpServers / mcpClients)
│   │   ├── models.ts              Model Selection + Advanced Configuration
│   │   ├── subagents.ts           Sub-agents
│   │   ├── routers.ts             Use any model router (factory mode)
│   │   └── runtime.ts             my_agent (HttpAgent), slow agent, MyRunner
│   └── harness/                   local MCP servers, stand-in AG-UI server on :8000
├── frontend/src/
│   ├── lib/nav-config.ts          ★ nav, routes, doc links, statuses (no imports; read by the autorecorder)
│   ├── lib/route-notes.ts         per-route notes: demonstrates, Try it, source panels, callouts
│   ├── lib/troubleshooting.ts     in-app known issues and discrepancies
│   ├── lib/harness.ts             runtime URLs and raw fetch helpers for probe panels
│   ├── router.ts                  notes route + /demo-chat route derived from nav-config
│   ├── App.vue                    root CopilotKitProvider; sidebar layout or full-bleed demo
│   ├── components/                NavSidebar, RouteHeader, DemoFrame, DemoTabs, AgentPicker, EventLog, …
│   ├── views/                     Home, Status, RouteNotes, NotInVueDocs, Troubleshooting
│   ├── routes/<route>/demo-chat/DemoChat.vue   one chrome-free demo per doc page
│   └── demos/                     the doc's own components, as close to verbatim as runs
└── autorecorder/                  see §13
```

## 12. References

Every page tested, grouped like the doc sidebar (all under [docs.copilotkit.ai/vue/built-in-agent](https://docs.copilotkit.ai/vue/built-in-agent)):

- **Getting Started:** [Quickstart](https://docs.copilotkit.ai/vue/built-in-agent)
- **Basics › Chat:** [Prebuilt Components](https://docs.copilotkit.ai/vue/built-in-agent/prebuilt-components) · Custom Look and Feel: [Slots](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/slots), [Headless UI](https://docs.copilotkit.ai/vue/built-in-agent/custom-look-and-feel/headless-ui)
- **Basics › Threads:** [Threads Drawer](https://docs.copilotkit.ai/vue/built-in-agent/prebuilt-components/copilot-threads-drawer), [Headless Threads](https://docs.copilotkit.ai/vue/built-in-agent/headless-threads) · [Frontend Tools](https://docs.copilotkit.ai/vue/built-in-agent/frontend-tools)
- **Generative UI › Controlled:** [Components as Tools](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-based), [Tool Call Rendering](https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-rendering)
- **Interactivity:** [Shared State](https://docs.copilotkit.ai/vue/built-in-agent/shared-state), [Agent Read-Only Context](https://docs.copilotkit.ai/vue/built-in-agent/shared-state/agent-readonly), [HITL Overview](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop), [Pausing the Agent for Input](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/useInterrupt), [Headless Interrupts](https://docs.copilotkit.ai/vue/built-in-agent/human-in-the-loop/headless)
- **Agent capabilities › Built-in Agent:** [Server Tools](https://docs.copilotkit.ai/vue/built-in-agent/server-tools), [MCP Servers](https://docs.copilotkit.ai/vue/built-in-agent/mcp-servers), [Model Selection](https://docs.copilotkit.ai/vue/built-in-agent/model-selection), [Advanced Configuration](https://docs.copilotkit.ai/vue/built-in-agent/advanced-configuration) · [Sub-agents](https://docs.copilotkit.ai/vue/built-in-agent/multi-agent/subagents)
- **Backend › Runtime:** [Copilot Runtime](https://docs.copilotkit.ai/vue/built-in-agent/backend/copilot-runtime), [Runtime HTTP endpoints](https://docs.copilotkit.ai/vue/built-in-agent/backend/runtime-endpoints), [Use any model router](https://docs.copilotkit.ai/vue/built-in-agent/backend/custom-agent), [AgentRunner and persistence](https://docs.copilotkit.ai/vue/built-in-agent/backend/agent-runner), [Connect AG-UI agents](https://docs.copilotkit.ai/vue/built-in-agent/backend/ag-ui)
- **Troubleshooting:** [Common Issues](https://docs.copilotkit.ai/vue/built-in-agent/troubleshooting/common-issues)

Snapshots of each, as fetched, are in `docs-snapshot/`. API reference: [docs.copilotkit.ai/reference/vue](https://docs.copilotkit.ai/reference/vue).

## 13. Autorecorder

`autorecorder/` records one video per demo page. For each page it opens the live doc page and scrolls it, switches to a simulated VS Code showing this repo's code for that page (ending on `frontend/package.json`, so the clip shows the package versions), then switches to Chrome and drives the demo. Every page script requires the page's own evidence (a WeatherCard, `sev1` in the filter, a 403 in the endpoint table, …), not just a reply. Where the docs promise something the package does not do, that check is the page's **last** step, so the page is filmed in full and the run then fails honestly. Full guide: [autorecorder/README.md](autorecorder/README.md).

```bash
npm run dev                         # both services must be up
cd autorecorder && npm install
npm run doctor && npm run coverage  # both exit 0 (verified)
npm run doctor:online               # also passes (verified)
npm run record                      # all 22 pages → videos/BUILTIN-vue-NN-Name.webm
npm run manifest                    # commit videos/manifest.json + MANIFEST.md
```

**Run on 1.90.0, 2026-11-23, live model:** **15 pages pass**. The same **5 honest fails** as on 1.89.0 (Threads Drawer, Tool Call Rendering, Advanced Configuration, Sub-agents, Use any model router), each at its final step. **2 pages were blocked by the environment**, not by the package: Copilot Runtime (header-forwarding step) and Connect AG-UI agents (HttpAgent step) both call `http://localhost:8000/`, and another local project's Python server held `127.0.0.1:8000`, so the request never reached this repo's remote AG-UI server (`/harness/remote-agui` counted 0 runs). Both passed on 1.89.0, so their ✅ stands on that run until they are re-recorded with :8000 free. Other notes from this run: the full `npm run record` hung at the start of page 15 with both services healthy, so pages 15–22 were recorded one `--page` at a time; Headless Threads was re-recorded with a new prompt after the model answered the old one with a tool call and no text.

**Previous run, 1.89.0, 2026-11-20, live model:** **17 pages pass** with their feature evidence required. **5 fail honestly**, each at its final step, after the page is filmed: Threads Drawer (no locked view, §9.5), Tool Call Rendering (doc backend, §9.1), Advanced Configuration (`prompt` override, §9.2), Sub-agents (§9.1) and Use any model router (TanStack, §9.1). Five pages were re-recorded after the first full run, which failed them on test-step choices rather than library behaviour: Slots and Shared State (waited for reply text the doc never promises), Components as Tools (the doc's bare prompt gets a refusal), Model Selection (relied on self-identification) and AgentRunner (prompt answered with a state-tool call). Videos are gitignored; `videos/manifest.json` records what each clip shows.

Recorder findings reported rather than changed (the recorder's `core/` must not be edited):

- **`.vue` code shows as plain text in the simulated IDE.** `core/ide/generator.ts` has no Vue grammar. The fix is one line, to be ported to all repos.
- **A page can hang before its first step with no timeout.** In `core/engine.ts` `recordPage`, between the “RECORDING:” header and “Step 1”, `chromium.launch`, `newContext`, the warm-up page's `video().delete()` and `newPage` are awaited with no overall deadline (only the warm-up `goto` has one). On 2026-11-23 the full run sat there on page 15 for ~2 h with both services healthy; another repo's recorder was driving Chrome at the same time. Fix belongs in `core/` (a per-page deadline), to be ported to all repos.
- Log text still says “Next.js compilation & React hydration”, and the doc page's “hydration not observed” warning fires on every page; both are cosmetic.
