/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ADAPT THIS DIRECTORY
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * What the recorder *does* on each demo page once it is open.
 *
 * The registry lives here rather than in `core/` on purpose: adding or removing
 * a page must never mean editing frozen code. A page with no entry falls back
 * to `runStandardAction` — type the prompt, submit, wait for the reply — which
 * is right for most pages. Write a handler only when a page needs more than
 * that: switching tabs, clicking an approval button, opening a panel.
 *
 * ── How this map was built (Vue built-in-agent docs, 2026-11-20) ──────────────────────────
 * Every handler lives in `bia.actions.ts` and was written against that demo's
 * own markup in `frontend/src/routes/<route>/demo-chat/DemoChat.vue` — the
 * tab labels it clicks and the `data-testid`s it requires. The React
 * reference's *.action.ts / *.steps.ts files were not copied: they drive React
 * DOM this app does not have. Quickstart stays on
 * `runStandardAction`: one prompt into one chat really is the whole page.
 *
 * Handlers should build on the helpers in `core/actions.ts`:
 *
 *   sendPrompt(page, prompt, opts)          types and submits, returns the
 *                                           assistant-message count from before
 *                                           submitting
 *   waitForAgentResponseCompletion(...)     waits for the reply to finish, and
 *                                           throws if none ever arrives
 *   promptsFor(config)                      the page's prompts[] , or [prompt]
 *
 * Pass that returned count into waitForAgentResponseCompletion on multi-turn
 * pages, or the previous turn's reply is mistaken for this one's.
 */

import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from './page-ready';

import * as vue from './bia.actions';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  'prebuilt-components': vue.runPrebuiltAction,
  'custom-look-and-feel-slots': vue.runSlotsAction,
  'custom-look-and-feel-headless-ui': vue.runHeadlessUiAction,
  'threads-drawer': vue.runThreadsDrawerAction,
  'threads-headless': vue.runHeadlessThreadsAction,
  'frontend-tools': vue.runFrontendToolsAction,
  'generative-ui-tool-based': vue.runComponentsAsToolsAction,
  'generative-ui-tool-rendering': vue.runToolRenderingAction,
  'shared-state': vue.runSharedStateAction,
  'shared-state-agent-readonly': vue.runAgentReadonlyAction,
  'human-in-the-loop': vue.runHitlAction,
  'shared-state-rendering-in-app': vue.runRenderingInAppAction,
  'governed-actions': vue.runGovernedActionsAction,
  'built-in-agent-server-tools': vue.runServerToolsAction,
  'built-in-agent-mcp-servers': vue.runMcpServersAction,
  'built-in-agent-model-selection': vue.runModelSelectionAction,
  'built-in-agent-advanced-configuration': vue.runAdvancedConfigurationAction,
  'multi-agent-subagents': vue.runSubagentsAction,
  // ADDED 2026-12-08: Components and surfaces sub-pages (frontend-genui/src/subpages/).
  'generative-ui-components-surfaces': vue.runGenuiSurfaceAction,
  'generative-ui-components-catalogs': vue.runGenuiSurfaceAction,
  'generative-ui-components-standard-catalog': vue.runGenuiSurfaceAction,
  'generative-ui-components-state-and-actions': vue.runGenuiSurfaceAction,
  'generative-ui-components-theming': vue.runGenuiSurfaceAction,
  'generative-ui-components-transports': vue.runGenuiSurfaceAction,
  'generative-ui-components-markdown-mode': vue.runGenuiSurfaceAction,
  'generative-ui-components-from-a2ui': vue.runGenuiSurfaceAction,
  // ADDED 2026-12-23 (owner's page list): the two interrupt pages and five Backend › Runtime pages.
  'human-in-the-loop-useInterrupt': vue.runUseInterruptAction,
  'human-in-the-loop-headless': vue.runHeadlessInterruptsAction,
  'backend-copilot-runtime': vue.runCopilotRuntimeAction,
  'backend-runtime-endpoints': vue.runRuntimeEndpointsAction,
  'backend-custom-agent': vue.runModelRouterAction,
  'backend-agent-runner': vue.runAgentRunnerAction,
  'backend-ag-ui': vue.runAgUiAction,
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  // One gate for every page, including the ones that fall through to
  // runStandardAction. The engine waits for the route to respond and for
  // `chatReady` to be visible, but a dev server compiles client chunks lazily,
  // so markup can be on screen before anything is wired to it -- and a prompt
  // typed into an unhydrated input goes nowhere. Handlers that remount a chat
  // mid-run (tab switches) call waitForDomSettled again themselves.
  await waitForPageReady(page, { label: config.id, route: config.route });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}
