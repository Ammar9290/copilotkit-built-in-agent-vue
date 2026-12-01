/**
 * The in-app "Known issues & notes" page (views/Troubleshooting.vue).
 *  - ISSUES: the Built-in Agent Common Issues page (and the quickstart's own
 *    troubleshooting accordion), translated to this repo's symptoms.
 *  - DISCREPANCIES: every doc-vs-package difference found while building the
 *    suite. None is worked around in the library; the README §9 has the same list.
 */

export interface Discrepancy {
  /** Doc path under DOCS_ROOT, without the leading slash, then a label. */
  page: string;
  issue: string;
}

export interface Issue {
  symptom: string;
  fix: string;
  /** Doc path under DOCS_ROOT, without the leading slash. */
  source: string;
}

const B = "vue/built-in-agent";

export const ISSUES: Issue[] = [
  {
    symptom: "Chat renders unstyled.",
    fix: "`@copilotkit/vue/styles.css` must be imported once in the app entry; this repo does it in frontend/src/main.ts.",
    source: B,
  },
  {
    symptom: "No reply; the Home page says the runtime is unreachable.",
    fix: "Start the runtime (`npm run dev` at the repo root) and check `GET http://localhost:8200/api/copilotkit/info`. If something else holds :8200, run with `PORT=…` and set `VITE_RUNTIME_URL` to match.",
    source: `${B}/troubleshooting/common-issues`,
  },
  {
    symptom: "CORS error in the browser console.",
    fix: "Vite (:5173) and the runtime (:8200) are different origins; every handler in backend/server.ts passes `cors: true`. `createCopilotNodeListener` does not enable CORS by default.",
    source: B,
  },
  {
    symptom: "RUN_ERROR mentioning an API key, credits or authentication.",
    fix: "Set the provider key in backend/.env (OPENAI_API_KEY for nearly every page). Anthropic, Google, MiniMax and OpenRouter only matter on the Model Selection / Advanced Configuration pages.",
    source: `${B}/model-selection`,
  },
  {
    symptom: "RUN_ERROR: chat() needs a threadId.",
    fix: "Expected on every TanStack AI agent (tool-rendering, router-tanstack-*, subagents): the doc samples do not pass `threadId`, which @tanstack/ai 1.x requires. Left as documented.",
    source: `${B}/backend/custom-agent`,
  },
  {
    symptom: "The agent answers with an empty message.",
    fix: "Usually an unsupported model string, an empty prompt, or a frontend tool handler that throws. Check the runtime log for the AI SDK warning or error.",
    source: `${B}/troubleshooting/common-issues`,
  },
  {
    symptom: "POST /agent/:id/connect returns 404 right after page load.",
    fix: "The agent id is not registered (404 `Agent not found`). InMemoryAgentRunner returns an empty stream for a fresh thread, so with a registered id this does not happen; the Runtime HTTP endpoints page shows both.",
    source: `${B}/troubleshooting/common-issues`,
  },
  {
    symptom: "Threads Drawer stuck on “Loading threads…”.",
    fix: "Threads need CopilotKit Intelligence. Without a license the drawer is documented to show a locked view; in 1.89.0 and 1.90.0 it keeps loading instead.",
    source: `${B}/prebuilt-components/copilot-threads-drawer`,
  },
  {
    symptom: "my_agent (HttpAgent on :8000) never replies.",
    fix: "Another process holds localhost:8000 (a Python server answers `{\"detail\":\"Not Found\"}`). The harness's remote AG-UI server binds `::`, so a process on 127.0.0.1:8000 wins. Stop it; /harness/remote-agui then counts runs.",
    source: `${B}/backend/ag-ui`,
  },
  {
    symptom: "GET /threads or POST /threads/clear returns 403.",
    fix: "Documented: listing and clearing threads need `identifyUser` (or `threads: { access: \"open\" }`) on CopilotRuntime. The runtime logs the same hint at startup.",
    source: `${B}/backend/runtime-endpoints`,
  },
  {
    symptom: "Runtime memory keeps growing.",
    fix: "InMemoryAgentRunner is bounded; this repo sets maxThreads 200, maxRunsPerThread 50, maxBytes 128 MiB on MyRunner (backend/server.ts).",
    source: `${B}/troubleshooting/common-issues`,
  },
];

export const DISCREPANCIES: Discrepancy[] = [
  { page: `${B}/backend/custom-agent (also tool-rendering, multi-agent/subagents)`, issue: "Every TanStack AI sample fails at runtime with `chat() needs a threadId`: @tanstack/ai has required `threadId` since 1.0.0 (2026-10-22) and the samples never pass one. The types reject them too, so each call carries a commented `@ts-expect-error`." },
  { page: `${B}/advanced-configuration`, issue: "`prompt` is listed as overridable (and is in the `OverridableProperty` type), but BuiltInAgent (1.89.0 and 1.90.0) never checks it, so a browser-supplied prompt is ignored. `model`, `temperature` etc. do apply." },
  { page: `${B}/advanced-configuration (also model-selection)`, issue: "The overridable-properties frontend sample is React (`runtimeUrl`, `properties={{…}}`) on a Vue page." },
  { page: `${B}/generative-ui/tool-rendering`, issue: "The backend tool is TanStack `weather`, every frontend renderer targets `get_weather`, and the samples render `<CopilotChat />` on `default`, which has no tools. The per-tool renderer can never match the doc's own backend." },
  { page: `${B}/shared-state`, issue: "The “Seed the state” step is a React sample (app/page.tsx, useEffect, @copilotkit/react-core/v2) on the Vue page, and seeds a `todos` shape unrelated to the page's `workspace` example." },
  { page: `${B}/custom-look-and-feel/slots`, issue: "The `labels` prop is typed as the literal default strings in 1.89.0 and 1.90.0, so the doc's custom labels do not compile (they work at runtime). Cast with `as never`." },
  { page: `${B}/human-in-the-loop (also tool-rendering)`, issue: "`useHumanInTheLoop` / `useRenderTool` render types require a component accepting every render prop; the doc's TimePickerCard and WeatherToolCard declare a subset and are rejected. Cast with `as never`; they work at runtime." },
  { page: `${B}/human-in-the-loop`, issue: "The page says interrupts are temporarily unavailable on the Built-in Agent, yet /info advertises `capabilities.humanInTheLoop.interrupts: true` for every BuiltInAgent." },
  { page: `${B}/prebuilt-components/copilot-threads-drawer`, issue: "Without a license the drawer is documented to show a locked view; it stays on “Loading threads…”." },
  { page: `${B}/multi-agent/subagents`, issue: "The sample imports `openaiText` from \"../openai-text\" (showcase-internal), shows no supervisor agent and no frontend code, and says the agent loop writes `/delegations` with a STATE_DELTA. With the TanStack failure nothing is delegated, so the claim cannot be confirmed." },
  { page: `${B}/backend/custom-agent`, issue: "The forwardedProps section ends with “Forward those preferences from the frontend provider:” and no code. The async sample's `openai(\"gpt-6-luna\", { apiKey })` does not type-check against @ai-sdk/openai 3.x. The Custom quick start fetches a placeholder URL." },
  { page: `${B}/backend/runtime-endpoints`, issue: "A multi-route client against a single-route runtime is documented to get 404 on `GET /info`; the single-route Node handler answers 405." },
  { page: `${B}/backend/agent-runner`, issue: "SqliteAgentRunner's read routes answer 422 as documented, but the body says “Missing CopilotKitIntelligence configuration”." },
  { page: `${B}/server-tools`, issue: "For an unserializable tool result the client receives the documented placeholder, but the model's reply quoted a cycle-safe serialisation of the object, so the model did not reason over the placeholder." },
  { page: `${B} (sidebar)`, issue: "CSS Customization, Multimodal Attachments, Voice, A2UI (+ Dynamic/Fixed Schema) and Authentication are in the sidebar but 308 to the Vue root; Generative UI Overview 308s to Components as Tools; the CopilotChat/Sidebar/Popup/chat-controls sub-pages 308 to Prebuilt Components." },
];
