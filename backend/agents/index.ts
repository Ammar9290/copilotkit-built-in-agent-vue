/**
 * Every agent id the frontend uses, registered on the main runtime.
 * Grouped by the doc page that needs it; see each file's header.
 */
import { basicAgents } from "./basics.js";
import { generativeUiAgents } from "./generative-ui.js";
import { serverToolAgents } from "./server-tools.js";
import { mcpAgents } from "./mcp.js";
import { modelAgents } from "./models.js";
import { subagentAgents } from "./subagents.js";
import { routerAgents } from "./routers.js";
import { aguiAgents, slowAgent } from "./runtime.js";

export function buildAgents(port: number) {
  return {
    ...basicAgents(),
    ...generativeUiAgents(),
    ...serverToolAgents(),
    ...mcpAgents(port),
    ...modelAgents(),
    ...subagentAgents(),
    ...routerAgents(port),
    ...aguiAgents(),
    slow: slowAgent(),
  };
}
