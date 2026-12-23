/**
 * Page scripts for the Vue (Built-in Agent) harness, as step lists (see steps.ts).
 *
 * Each was written against that page's own markup in
 * `frontend/src/routes/<route>/demo-chat/DemoChat.vue`: the tab labels it
 * clicks, the `data-agent` buttons it picks, the `data-testid`s it requires.
 *
 * `expect` is proof that the doc's documented behaviour happened; the run
 * fails at the first one that never shows. Where a page documents
 * something the package does not do, that check is the LAST step, so the
 * whole page is filmed first and the run then reports the discrepancy
 * ("honest fail", README §13). `note` is evidence that depends on the model
 * or on optional configuration; it never fails a run.
 *
 * Prompt indexes refer to the page's `prompts[]` in config/pages.config.ts.
 */

import { type Page } from 'playwright';
import { type PageActionHandler } from '../core/types';
import { sleep } from '../core/overlays/cursor';
import { getAssistantMessageCount, waitForAgentResponseCompletion } from '../core/actions';
import { stepsHandler, type Step } from './steps';
import { control, humanClickLocator } from './drive';

const REPLY = '[data-testid="copilot-assistant-message"]';
const reply = (text: string) => `${REPLY}:has-text("${text}")`;
const tool = (name: string) => `[data-testid="copilot-tool-render-name"]:text-is("${name}")`;
const agent = (id: string) => `[data-agent="${id}"]`;
const fired = (cb: string) => `[data-callback="${cb}"]:not(:text-is("0"))`;

/** Clicks a button that starts a run itself (no chat input), then waits for the reply. */
function clickAndAwaitReply(name: string, waitMs = 2500): Step['run'] {
  return async (page: Page) => {
    const before = await getAssistantMessageCount(page);
    console.log(`   🖱️  ${name}`);
    await humanClickLocator(page, control(page, name, true), { timeoutMs: 15000 });
    await waitForAgentResponseCompletion(page, waitMs, before);
  };
}

/** Fails unless `selector`'s text does NOT contain any of `forbidden`. */
function expectAbsentText(selector: string, forbidden: string[], why: string): Step['run'] {
  return async (page: Page) => {
    const text = (await page.locator(selector).first().textContent()) ?? '';
    const found = forbidden.filter((f) => text.includes(f));
    if (found.length) throw new Error(`${why}: found ${found.join(', ')}`);
    console.log(`   ✓ none of ${forbidden.join(', ')} in ${selector}`);
  };
}

// ── Basics ─────────────────────────────────────────────────────────────────

export const runPrebuiltAction = stepsHandler('Prebuilt Components', [
  {
    variant: 'CopilotChat',
    noChat: true,
    label: 'starter suggestion',
    expect: { selector: '[data-testid="copilot-chat-suggestion-pill"]:has-text("Summarize")', why: 'useConfigureSuggestions did not reach the chat' },
  },
  { variant: 'CopilotChat', prompt: 0 },
  { variant: 'CopilotSidebar', prompt: 1 },
  { variant: 'CopilotPopup', prompt: 2 },
]);

export const runSlotsAction = stepsHandler('Slots', [
  {
    variant: 'Welcome screen',
    noChat: true,
    expect: { selector: '.welcome-card:has-text("How can we help?")', why: 'the welcome-screen slot did not render' },
    // The doc's claim is that the slot's onSubmitMessage submits through the
    // existing chat, so the proof is the user message. The `default` agent
    // sometimes answers "Show my open tickets" with only an AGUISendStateDelta
    // call and no text, so the reply itself is a note, not a requirement.
    thenClicks: ['Show my open tickets'],
  },
  {
    label: 'onSubmitMessage submitted',
    expect: { selector: '[data-testid="copilot-user-message"]:has-text("Show my open tickets")', why: "the welcome-screen slot's onSubmitMessage did not submit" },
    note: { selector: REPLY, why: 'the agent replied with text', timeoutMs: 20000 },
  },
  { variant: 'Assistant message', prompt: 0, expect: { selector: '.reviewed-badge', why: 'toolbar-items slot did not render the Reviewed badge' } },
  { variant: 'Tailwind classes', prompt: 1, expect: { selector: '[class*="bg-gray-50"][class*="rounded-xl"]', why: 'class was not applied to CopilotChatMessageView' } },
  { variant: 'Props override', prompt: 2, expect: { selector: '[data-testid="message-view"].my-custom-messages', why: 'v-bind props / attributes were not applied' } },
  {
    variant: 'Custom component',
    prompt: 3,
    messageSelector: '[data-testid="custom-message-view"] [data-role="assistant"]',
    expect: { selector: '[data-testid="custom-message-view"] [data-role="assistant"]', why: 'CustomMessageView did not render the reply' },
  },
  { variant: 'Two levels', prompt: 4, expect: { selector: '[data-testid="custom-toolbar-action"]', why: 'two-level toolbar-items slot did not render' } },
  {
    variant: 'Three levels',
    prompt: 5,
    expect: { selector: '[data-testid="copy-response"]', why: 'three-level copy-button slot did not render' },
    thenClicks: [{ selector: '[data-testid="copy-response"] >> nth=-1' }],
  },
  {
    label: 'copy-button onCopy',
    expect: { selector: '[data-testid="copy-count"]:has-text("1×")', why: 'the onCopy action passed to the copy-button slot did not run' },
  },
  {
    variant: 'Labels',
    noChat: true,
    expect: { selector: 'textarea[placeholder="Ask your agent anything…"]', why: 'labels.chatInputPlaceholder was not applied' },
  },
  {
    variant: 'Disclaimer',
    noChat: true,
    expect: { selector: '.support-disclaimer:has-text("Responses may be inaccurate.")', why: 'the input disclaimer slot did not render' },
  },
]);

export const runHeadlessUiAction = stepsHandler('Headless UI', [
  {
    variant: 'Minimal example',
    prompt: 0,
    inputSelector: '[data-testid="headless-minimal"] input[aria-label="Message"]',
    messageSelector: '[data-testid="headless-minimal"] article[data-role="assistant"]',
    expect: { selector: '[data-testid="headless-minimal"] article[data-role="assistant"]', why: 'the headless chat never showed an assistant message' },
  },
  {
    variant: 'Complete example',
    prompt: 1,
    inputSelector: 'input[aria-label="Message"]',
    messageSelector: `[data-testid="headless-complete"] ${REPLY}`,
    expect: [
      { selector: `[data-testid="headless-complete"] .assistant-bubble ${REPLY}`, why: 'RenderedMessages did not wrap the assistant message in its bubble' },
      { selector: '[data-testid="headless-complete"] .user-bubble', why: 'RenderedMessages did not render the user-message slot' },
    ],
  },
]);

export const runThreadsDrawerAction = stepsHandler('Threads Drawer', [
  { variant: 'Drawer + chat', prompt: 0 },
  {
    variant: 'Own New conversation button',
    prompt: 0,
    thenClicks: ['New conversation'],
  },
  {
    label: 'startNewThread shows the welcome screen',
    expect: { selector: '[data-testid="copilot-chat-view-welcome-screen"]', why: 'startNewThread() did not give the chat a fresh thread' },
  },
  {
    variant: 'Controlled thread id',
    noChat: true,
    run: async (page) => {
      const label = page.locator('[data-testid="controlled-thread-id"]');
      const before = await label.textContent();
      await humanClickLocator(page, control(page, 'New conversation', true), { timeoutMs: 15000 });
      await sleep(800);
      const after = await label.textContent();
      if (before === after) throw new Error('Controlled thread id: the app-owned threadId did not change');
      console.log(`   ✓ threadId changed: ${before} → ${after}`);
    },
  },
  {
    variant: 'Slots',
    noChat: true,
    note: { selector: 'copilotkit-threads-drawer >> text=My conversations', why: 'the header web-component slot is projected' },
  },
  // Last: the documented unlicensed state. Without a license the drawer is
  // documented to show a locked view in place of the list.
  {
    variant: 'Drawer + chat',
    noChat: true,
    expect: {
      selector: 'copilotkit-threads-drawer >> text=/upgrade|unlock|locked|license/i',
      why: 'no locked view: without a Threads license the drawer never leaves "Loading threads…" (README known issue)',
      timeoutMs: 15000,
    },
  },
]);

export const runHeadlessThreadsAction = stepsHandler('Headless Threads', [
  {
    prompt: 0,
    note: [
      { selector: '[data-testid="thread-sidebar"] li', why: 'a thread row appeared (needs CopilotKit Intelligence)' },
      { selector: '[data-testid="threads-status"]', why: 'useThreads status line (isLoading / error)' },
    ],
    focus: '[data-testid="threads-status"]',
  },
]);

export const runFrontendToolsAction = stepsHandler('Frontend Tools', [
  { prompt: 0, expect: { selector: '[data-testid="current-filter"]:has-text("sev1")', why: 'filter_incidents never ran in the browser' } },
  { prompt: 1, expect: { selector: '[data-testid="current-filter"]:has-text("all")', why: 'filter_incidents did not reset the filter' } },
]);

// ── Generative UI ──────────────────────────────────────────────────────────

export const runComponentsAsToolsAction = stepsHandler('Components as Tools', [
  // The doc's own prompt. The `default` agent has no weather source, and
  // gpt-6-luna usually declines to invent values, so this is evidence only.
  { label: "doc's prompt", prompt: 0, note: { selector: '[data-testid="weather-card"]', why: 'the model called show_weather for the bare question' } },
  { label: 'values given', prompt: 1, expect: { selector: '[data-testid="weather-card"]:has-text("Paris")', why: 'show_weather never rendered WeatherCard' } },
]);

export const runToolRenderingAction = stepsHandler('Tool Call Rendering', [
  {
    label: 'harness backend · default renderer',
    clickSelectors: [agent('tool-rendering-harness')],
    variant: 'Default (zero-config)',
    prompt: 0,
    expect: { selector: tool('get_weather'), why: 'useDefaultRenderTool() did not render the tool call' },
  },
  {
    variant: 'Custom catch-all',
    prompt: 1,
    expect: { selector: '[data-testid="branded-tool-card"]', why: 'useDefaultRenderTool({ render: BrandedToolCard }) did not render' },
  },
  {
    variant: 'Per-tool renderer',
    prompt: 2,
    expect: { selector: tool('get_air_quality'), why: 'the wildcard fallback did not render an un-named tool' },
  },
  {
    label: 'per-tool get_weather',
    prompt: 3,
    expect: { selector: '[data-testid="weather-tool-card"]', why: 'useRenderTool(get_weather) did not render WeatherToolCard' },
  },
  // Last: the doc's own backend (TanStack `weather` tool).
  {
    label: 'doc backend (TanStack weather tool)',
    clickSelectors: [agent('tool-rendering')],
    variant: 'Default (zero-config)',
    prompt: 0,
    awaitReply: false,
    waitMs: 6000,
    expect: {
      selector: tool('weather'),
      why: 'the doc backend never called its tool: chat() needs a threadId (@tanstack/ai 1.x), so the run errors (README known issue)',
      timeoutMs: 10000,
    },
  },
]);

// ── Interactivity ──────────────────────────────────────────────────────────

export const runSharedStateAction = stepsHandler('Shared State', [
  {
    label: 'seeded state',
    noChat: true,
    expect: { selector: '[data-testid="shared-state-json"]:has-text("Try the agent")', why: 'the seeding setState never reached agent.state' },
  },
  {
    label: 'agent → app',
    prompt: 0,
    // The doc's agent has the default maxSteps (1): its turn ends with the
    // AGUISendStateDelta call and no text, so wait for the state, not a reply.
    awaitReply: false,
    waitMs: 3000,
    expect: { selector: '[data-testid="shared-workspace"] li:has-text("buy milk")', why: 'the agent state update never reached SharedWorkspace' },
  },
  {
    label: 'app → agent',
    thenClicks: ['Prefer concise answers'],
  },
  {
    label: 'tone written',
    expect: { selector: '[data-testid="shared-state-json"]:has-text("concise")', why: 'setState did not write preferences.tone' },
    prompt: 1,
    note: { selector: reply('concise'), why: 'the agent read the tone the UI wrote' },
  },
]);

export const runAgentReadonlyAction = stepsHandler('Agent Read-Only Context', [
  { prompt: 0, expect: { selector: reply('northstar'), why: 'the agent did not see the useAgentContext value' } },
]);

export const runHitlAction = stepsHandler('HITL Overview', [
  {
    prompt: 0,
    awaitReply: false,
    waitMs: 1000,
    expect: { selector: '[data-testid="time-picker"] button:not([disabled])', why: 'schedule_meeting never rendered TimePickerCard with respond' },
    run: clickAndAwaitReply('Tomorrow at 09:00', 3000),
  },
  { label: 'resumed with the answer', note: { selector: reply('9'), why: 'the agent folded chosen_time into its reply' } },
]);

// ADDED: 2026-12-07, Render agent state in your app.
export const runRenderingInAppAction = stepsHandler('Render agent state in your app', [
  {
    prompt: 0,
    // CHANGED 2026-12-09: on CopilotKit 1.92.0 the agent updates the canvas with no chat text, so a
    // chat-reply wait failed working takes. The canvas item turning done is the answer (waited 30 s).
    awaitReply: false,
    waitMs: 1000,
    expect: { selector: '[data-testid="canvas"] li:nth-child(2)[data-done="true"]', why: 'the prototype item never turned data-done=true on the canvas' },
  },
]);

// ADDED: 2026-12-07, Governed Action Approval UI (useHumanInTheLoop path).
export const runGovernedActionsAction = stepsHandler('Governed Action Approval UI', [
  {
    prompt: 0,
    awaitReply: false,
    waitMs: 1000,
    expect: { selector: 'button:has-text("Approve and run")', why: 'approve_governed_action never rendered GovernedActionCard with respond' },
    run: clickAndAwaitReply('Approve and run', 3000),
  },
]);

// ADDED: 2026-12-23, Pausing the Agent for Input. A text reply is not enough: the page's main
// feature is the useInterrupt panel, so the run passes only if its Approve button appears, and
// then the click resumes the run.
export const runUseInterruptAction = stepsHandler('Pausing the Agent for Input', [
  {
    prompt: 0,
    awaitReply: false,
    waitMs: 1000,
    expect: {
      selector: '[data-testid="approval-panel"] section button:has-text("Approve")',
      why: 'no interrupt: the run never ended with an AG-UI interrupt, so useInterrupt\'s ApprovalPanel never rendered (the page says interrupts are unavailable on the Built-in Agent)',
      timeoutMs: 45000,
    },
    run: clickAndAwaitReply('Approve', 3000),
  },
]);

// ADDED: 2026-12-23, Headless Interrupts: the pending request must show in the panel outside the chat.
export const runHeadlessInterruptsAction = stepsHandler('Headless Interrupts', [
  {
    prompt: 0,
    awaitReply: false,
    waitMs: 1000,
    expect: {
      selector: '[data-testid="headless-interrupt"] section button:has-text("Approve")',
      why: 'nothing pending: no interrupt reached the headless panel outside the chat (the page says interrupts are unavailable on the Built-in Agent)',
      timeoutMs: 45000,
    },
    run: clickAndAwaitReply('Approve', 3000),
  },
]);

// ── Agent capabilities ─────────────────────────────────────────────────────

export const runServerToolsAction = stepsHandler('Server Tools', [
  {
    label: 'getWeather + colliding frontend tool',
    prompt: 0,
    expect: [
      { selector: tool('getWeather'), why: 'getWeather was never called' },
      { selector: reply('72'), why: 'the reply did not use the server tool result' },
      { selector: '[data-testid="frontend-getweather-fired"]:has-text("0×")', why: 'the frontend getWeather ran: the server tool did not win the name collision' },
    ],
  },
  {
    label: 'multiple tools, maxSteps 5',
    clickSelectors: [agent('server-tools-multi')],
    prompt: 1,
    expect: [
      { selector: tool('searchDocs'), why: 'searchDocs was not called' },
      { selector: tool('createTicket'), why: 'createTicket was not chained after searchDocs' },
    ],
  },
  { label: 'thrown error', prompt: 2, expect: { selector: tool('getUser'), why: 'getUser was not called' }, note: { selector: reply('No user'), why: 'the agent relayed the thrown error' } },
  { label: 'unserializable result', prompt: 3, note: { selector: '[data-testid="copilot-tool-render"]:has-text("Unserializable")', why: 'the tool result became a placeholder' } },
]);

export const runMcpServersAction = stepsHandler('MCP Servers', [
  {
    label: 'collision prefixes + own getUser',
    prompt: 0,
    expect: [
      { selector: tool('production_search'), why: 'the colliding MCP tool was not exposed as production_search' },
      { selector: tool('getUser'), why: "the agent's own getUser did not keep its name" },
      { selector: '[data-testid="probe-mcp"]:has-text("production")', why: 'the production MCP server never received the call' },
    ],
  },
  {
    label: 'mcpClients (cached provider)',
    clickSelectors: [agent('mcp-clients')],
    prompt: 1,
    expect: { selector: tool('search'), why: 'the mcpClients tool was not called' },
  },
  {
    label: 'unreachable server skipped',
    clickSelectors: [agent('mcp-unreachable')],
    prompt: 2,
    note: { selector: reply('search'), why: 'the run continued with the reachable server' },
  },
]);

let overrideRequest: Promise<import('playwright').Request> | undefined;

export const runModelSelectionAction = stepsHandler('Model Selection', [
  // chatTurn already fails the run when no reply arrives (a missing key or a
  // bad model ends in RUN_ERROR), so a reply is the proof the model string
  // resolved. Self-identification is unreliable (Claude has answered
  // "Cognigy", "Cohere" and "Anthropic" to the same prompt), so the company
  // name is only a note.
  { label: 'openai:', clickSelectors: [agent('model-openai')], prompt: 0, note: { selector: reply('OpenAI'), why: 'names its trainer' } },
  { label: 'openai/ (slash form)', clickSelectors: [agent('model-openai-slash')], prompt: 0, note: { selector: reply('OpenAI'), why: 'names its trainer' } },
  { label: 'anthropic:', clickSelectors: [agent('model-anthropic')], prompt: 0, note: { selector: reply('Anthropic'), why: 'names its trainer' } },
  { label: 'AI SDK instance', clickSelectors: [agent('model-aisdk-instance')], prompt: 0 },
  { label: 'provider.chat()', clickSelectors: [agent('model-aisdk-chat')], prompt: 0 },
  { label: 'google: (key without credits)', clickSelectors: [agent('model-google')], prompt: 0, awaitReply: false, waitMs: 5000 },
  {
    label: 'overridable model via provider properties',
    clickSelectors: [agent('model-overridable'), `[data-testid="override-model"] ${agent('anthropic:claude-sonnet-4-6')}`],
    run: async (page) => {
      overrideRequest = page.waitForRequest((r) => r.url().includes('/agent/model-overridable/run'), { timeout: 30000 });
    },
  },
  { label: 'ask', prompt: 0 },
  {
    label: 'properties → forwardedProps',
    run: async () => {
      const body = JSON.parse((await overrideRequest!).postData() ?? '{}') as { forwardedProps?: { model?: string } };
      if (body.forwardedProps?.model !== 'anthropic:claude-sonnet-4-6') {
        throw new Error(`provider properties did not reach the run as forwardedProps (got ${JSON.stringify(body.forwardedProps)})`);
      }
      console.log('   ✓ run carried forwardedProps.model = anthropic:claude-sonnet-4-6');
    },
  },
]);

export const runAdvancedConfigurationAction = stepsHandler('Advanced Configuration', [
  {
    label: 'toolChoice forces searchDocs',
    prompt: 0,
    awaitReply: false,
    waitMs: 5000,
    expect: { selector: tool('searchDocs'), why: 'toolChoice did not force searchDocs' },
  },
  { label: 'system prompt', clickSelectors: [agent('adv-system-prompt')], prompt: 1, expect: { selector: reply('Acme'), why: 'the configured prompt was not used' } },
  {
    label: 'generation params',
    clickSelectors: [agent('adv-generation')],
    prompt: 2,
    note: { selector: reply('gamma'), why: 'stopSequences ["END"] ignored by this provider (doc: unsupported parameters are ignored)' },
  },
  { label: 'forward system message', clickSelectors: [agent('adv-forwarding')], run: clickAndAwaitReply('+ system message, then ask') },
  { label: 'system message reached the model', expect: { selector: reply('PELICAN'), why: 'forwardSystemMessages did not forward the system message' } },
  { label: 'forward developer message', run: clickAndAwaitReply('+ developer message, then ask') },
  { label: 'developer message reached the model', expect: { selector: reply('HERON'), why: 'forwardDeveloperMessages did not forward the developer message' } },
  {
    label: 'urlDownload validation',
    clickSelectors: [agent('adv-url-download')],
    noChat: true,
    expect: { selector: '[data-testid="probe-url-download"]:has-text("unknown option")', why: 'invalid urlDownload options did not throw at construction' },
  },
  // Last: `prompt` is listed as overridable, but BuiltInAgent never applies it.
  {
    label: 'overridable prompt',
    clickSelectors: [agent('adv-overridable')],
    prompt: 3,
    expect: { selector: reply('Zorblax'), why: 'properties.prompt was ignored: BuiltInAgent 1.89.0 never applies a `prompt` override (README known issue)', timeoutMs: 10000 },
  },
]);

export const runSubagentsAction = stepsHandler('Sub-agents', [
  {
    prompt: 0,
    awaitReply: false,
    waitMs: 6000,
    expect: {
      selector: tool('research_agent'),
      why: 'the supervisor never delegated: chat() needs a threadId (@tanstack/ai 1.x), so the run errors (README known issue)',
      timeoutMs: 20000,
    },
  },
  { label: 'delegation log', expect: { selector: '[data-testid="delegation-log"] li', why: 'no STATE_DELTA wrote state.delegations' } },
]);

// ── Backend › Runtime ──────────────────────────────────────────────────────

export const runCopilotRuntimeAction = stepsHandler('Copilot Runtime', [
  {
    variant: 'GET /info',
    noChat: true,
    expect: { selector: '[data-testid="runtime-info"]:has-text("my_agent")', why: '/info did not list the registered agent keys' },
    focus: '[data-testid="runtime-info"]',
  },
  { variant: 'Default agent', prompt: 0 },
  {
    variant: 'Header forwarding',
    prompt: 0,
    expect: [
      { selector: '[data-testid="probe-remote-agui"]:has-text("x-tenant-id")', why: 'x-tenant-id was not forwarded to the agent' },
      { selector: '[data-testid="probe-remote-agui"]:has-text("authorization")', why: 'authorization was not forwarded to the agent' },
    ],
    run: expectAbsentText('[data-testid="probe-remote-agui"]', ['x-internal-debug', 'x-acme-trace', 'x-request-id'], 'a denied header reached the agent'),
  },
  { variant: 'Direct connection', prompt: 0 },
]);

export const runRuntimeEndpointsAction = stepsHandler('Runtime HTTP endpoints', [
  {
    variant: 'Routes',
    noChat: true,
    clickSelectors: ['[data-testid="run-all"]'],
    expect: [
      { selector: '[data-probe="info"] [data-status="200"]', why: 'GET /info' },
      { selector: '[data-probe="run"] [data-status="200"]', why: 'POST run' },
      { selector: '[data-probe="connect-unknown"] [data-status="404"]', why: 'unknown agent should 404' },
      { selector: '[data-probe="stop-bad"] [data-status="400"]', why: 'stop with an unknown key should 400' },
      { selector: '[data-probe="threads"] [data-status="403"]', why: 'GET /threads should 403 without identifyUser' },
      { selector: '[data-probe="clear"] [data-status="403"]', why: 'POST /threads/clear should 403 without identifyUser' },
      { selector: '[data-probe="inspector"] [data-status="204"]', why: 'inspector-metadata should 204 without Intelligence' },
      { selector: '[data-probe="single-info"] [data-status="200"]', why: 'single-route info envelope' },
    ],
    note: { selector: '[data-probe="single-get-info"] [data-status="404"]', why: 'doc: a multi-route client against a single-route runtime 404s on GET /info' },
    focus: '[data-testid="endpoint-probe"]',
  },
  { variant: 'Single-route: pinned true', prompt: 0 },
  // Last: the doc says the Vue provider discovers the transport by itself.
  { variant: 'Single-route: transport discovered', prompt: 0 },
]);

export const runModelRouterAction = stepsHandler('Use any model router', [
  { label: 'AI SDK', prompt: 0 },
  { label: 'Custom (fetch)', clickSelectors: [`[data-testid="picker-Quick Start"] ${agent('router-custom')}`], prompt: 0, expect: { selector: reply('custom LLM backend'), why: 'the custom factory did not stream the backend text' } },
  { label: 'async factory', clickSelectors: [agent('router-async')], prompt: 0 },
  {
    label: 'AI SDK + frontend tools',
    clickSelectors: [agent('router-aisdk-tools')],
    prompt: 1,
    awaitReply: false,
    waitMs: 6000,
    expect: { selector: '[data-testid="page-color"]:has-text("teal")', why: 'convertToolsToVercelAITools did not pass the frontend tool through' },
  },
  {
    label: 'Custom + tool events',
    clickSelectors: [agent('router-custom-tools')],
    prompt: 0,
    expect: [
      { selector: tool('getWeather'), why: 'the scripted tool-call events were not rendered' },
      { selector: reply('72'), why: 'the scripted text did not stream' },
    ],
  },
  { label: 'AI SDK + context', clickSelectors: [agent('router-aisdk-context')], prompt: 2, expect: { selector: reply('northstar'), why: 'the factory did not add input.context to the prompt' } },
  { label: 'AI SDK + reasoning', clickSelectors: [agent('router-aisdk-reasoning')], prompt: 3, expect: { selector: reply('391'), why: 'the reasoning factory did not answer' } },
  { label: 'AI SDK + forwardedProps', clickSelectors: [agent('router-aisdk-forwarded')], prompt: 0 },
  // Last: every TanStack AI factory on the page.
  {
    label: 'TanStack AI',
    clickSelectors: [`[data-testid="picker-Quick Start"] ${agent('router-tanstack')}`],
    prompt: 0,
    awaitReply: false,
    waitMs: 5000,
    expect: { selector: REPLY, why: 'TanStack factories fail: chat() needs a threadId (@tanstack/ai 1.x) (README known issue)', timeoutMs: 10000 },
  },
]);

export const runAgentRunnerAction = stepsHandler('AgentRunner and persistence', [
  {
    variant: 'Runner checks',
    noChat: true,
    clickSelectors: ['[data-testid="runner-run-all"]'],
    expect: [
      { selector: '[data-testid="runner-log"]:has-text("done")', why: 'the runner checks did not finish', timeoutMs: 60000 },
      { selector: '[data-testid="runner-log"]:has-text("Thread already running")', why: 'a second run on a busy thread did not throw by default' },
      { selector: '[data-testid="runner-log"]:has-text("supersede: run #2 → 200, 6 ticks")', why: 'onConcurrentRun "supersede" did not let the new run complete' },
      { selector: '[data-testid="runner-log"]:has-text("/messages → 422")', why: 'SqliteAgentRunner read routes did not answer 422' },
    ],
    focus: '[data-testid="runner-log"]',
  },
  { variant: 'SQLite chat', prompt: 0 },
]);

export const runAgUiAction = stepsHandler('Connect AG-UI agents', [
  {
    label: 'default agent',
    prompt: 0,
    expect: [
      { selector: '[data-testid="proxy-class"]:has-text("Proxied")', why: 'the frontend agent is not the runtime proxy' },
      { selector: fired('onRunStartedEvent'), why: 'onRunStartedEvent never fired' },
      { selector: fired('onTextMessageContentEvent'), why: 'onTextMessageContentEvent never fired' },
      { selector: fired('onRunFinishedEvent'), why: 'onRunFinishedEvent never fired' },
      { selector: fired('onMessagesChanged'), why: 'onMessagesChanged never fired' },
    ],
    focus: '[data-testid="event-log"]',
  },
  { label: 'HttpAgent on :8481', clickSelectors: [agent('my_agent')], prompt: 1, note: { selector: reply('8481'), why: 'the remote AG-UI server answered' } },
  {
    label: 'tool-call callbacks',
    clickSelectors: [agent('server-tools')],
    prompt: 2,
    expect: [
      { selector: fired('onToolCallStartEvent'), why: 'onToolCallStartEvent never fired' },
      { selector: fired('onToolCallResultEvent'), why: 'onToolCallResultEvent never fired' },
    ],
  },
]);

// ---------------------------------------------------------------------------------------------
// Components and surfaces sub-pages (React sidebar, Vue tab; frontend-genui/src/subpages/)
// ---------------------------------------------------------------------------------------------

const SURFACE_SEL = '[data-generative-ui-surface], .a2ui-surface';

/** Surfaces that show something new since `before` (the texts of the surfaces at send time): a new
 * surface, or a page target whose text changed (its fallback replaced), with visible text or sized media. */
async function surfacesShown(page: Page, before: string[]): Promise<{ added: number; shown: number }> {
  return page
    .evaluate(({ sel, prev }) => {
      const all = Array.from(document.querySelectorAll(sel)) as HTMLElement[];
      const fresh = all.filter((el, i) => i >= prev.length || (el.innerText || '').trim() !== prev[i]);
      const shown = fresh.filter((el) => {
        if ((el.innerText || '').trim()) return true;
        return Array.from(el.querySelectorAll('svg, canvas, img, button, input, iframe')).some((m) => {
          const r = m.getBoundingClientRect();
          return r.width * r.height >= 100;
        });
      }).length;
      return { added: fresh.length, shown };
    }, { sel: SURFACE_SEL, prev: before })
    .catch(() => ({ added: 0, shown: 0 }));
}

/** One prompt; passes when a generative-UI surface (in the chat or a page target) renders new content. */
export const runGenuiSurfaceAction: PageActionHandler = async (page, config, _root, ctx) => {
  const { sendPrompt } = await import('../core/actions');
  const { waitForUiOrRunEnd } = await import('../core/run-watch');
  const { checkpoint } = await import('../core/timeline');
  await page.locator('textarea').first().waitFor({ state: 'visible', timeout: 60000 });
  await sleep(1500);
  const surfacesBefore = await page
    .evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((el) => ((el as HTMLElement).innerText || '').trim()), SURFACE_SEL)
    .catch(() => [] as string[]);
  const sentAt = Date.now();
  const msgCount = await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  await Promise.race([
    waitForAgentResponseCompletion(page, 3000, msgCount, undefined, {
      startTimeoutMs: ctx.timeouts.replyStartMs,
      streamTimeoutMs: ctx.timeouts.replyStreamMs,
    }).catch((e) => ctx.warn(`Reply did not complete cleanly: ${String(e).slice(0, 160)}`)),
    waitForUiOrRunEnd(
      page,
      page.waitForFunction(
        ({ sel, prev }) =>
          Array.from(document.querySelectorAll(sel)).some(
            (el, i) => i >= prev.length || ((el as HTMLElement).innerText || '').trim() !== prev[i],
          ),
        { sel: SURFACE_SEL, prev: surfacesBefore },
        { timeout: 180000, polling: 500 },
      ),
      { timeoutMs: 180000, sinceT: sentAt },
    ),
  ]).catch(() => undefined);
  // The reply text can finish before the surface paints: give it up to 30 s, as a person would wait.
  for (let i = 0; i < 30 && (await surfacesShown(page, surfacesBefore)).shown === 0; i++) await sleep(1000);
  const s = await surfacesShown(page, surfacesBefore);
  void checkpoint('genui', 'generative-UI surface rendered with visible content', async () =>
    s.added > 0 && s.shown > 0 ? `${s.added} new or changed surface(s), ${s.shown} with visible content` : null,
  );
  await sleep(3000);
  if (s.shown === 0) {
    const last = ((await page.locator(REPLY).last().innerText().catch(() => '')) || '').trim();
    ctx.fail(`No generative-UI surface rendered (reply: "${last.slice(0, 160)}").`);
  }
};
