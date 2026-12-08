# Built-in Agent + vue harness

<!-- GENERATED from registry.json by 2-shared/qa-kit/registry.py. Do not edit: change the registry entry. -->

Docs QA harness for CopilotKit + Built-in Agent (vue): https://docs.copilotkit.ai/vue/built-in-agent. One route per doc page, doc code verbatim, one clip per working page. The goal is to find doc defects; fixes that hide one are banned.

## Rules

`.qa/` is the vendored copy of the shared tooling and rules (written by the sync script; never edit it here). Only the core is always loaded; open the pack for the job at hand.

@.qa/rules/CORE.md

- Building or changing a page, probing, findings: [.qa/rules/packs/build.md](.qa/rules/packs/build.md)
- Recorder actions and clips: [.qa/rules/packs/clip.md](.qa/rules/packs/clip.md)
- Doc drift and versions: [.qa/rules/packs/drift.md](.qa/rules/packs/drift.md)

Every clip is watched by a person before it is uploaded. Never review, score or summarise a recorded clip, and never build anything that does.

## This harness

- Ports (never 3000 / 8000):
  - **5180**: frontend (Vite; doc: 5173, via --port)
  - **5181**: Vite for frontend-genui/ (Components and surfaces page only (React-sidebar page, Vue tab, own app))
  - **8480**: Copilot Runtime (backend/server.ts; doc: 8200, via PORT): /api/copilotkit, -single, -supersede, -sqlite, local MCP stand-ins
  - **8481**: stand-in remote AG-UI agent (backend/harness/remote-agui-server.ts; doc: 8000), HttpAgent target
  - **8482**: Components and surfaces: the doc's own server.ts (frontend-genui/server.ts; doc: 8200), BuiltInAgent + TanStack AI
- Keys: `OPENAI_API_KEY`, `CPK_INTELLIGENCE_API_KEY`. Names in `.env.example`; values in gitignored env files locally and GitHub secrets in CI. Never print or commit them.
- The Copilot Runtime is its own Node process (`backend/server.ts`, 8480); the Vite app posts to it across origins.
- No agent process: BuiltInAgent runs inside the runtime and calls the model (openai:gpt-6-luna, as the docs write it).
- Each doc page is a route in `frontend/` with a chrome-free `/<route>/demo-chat`.
- Page statuses are taken from the team QA doc, not probed.
- Start everything: `bash start-all.sh`. Recorder: `autorecorder/` (`npm run record -- --pages=<id>`, `doctor`); `autorecorder/core/` is generated, never edited here.
- `assignment.json` is the single record per page: status, findings, and for a working page its clip.

## Working from this repo alone

The rules mention files of the pipeline workspace (`registry.json`, `2-shared/qa-kit/sync.sh`, `registry.py`, `3-output/`). Without that workspace:
- Shared tools are in `.qa/`: `python .qa/pages/deliver.py`, `node .qa/tools/drift.mjs`, `npx tsx ../.qa/tools/probe.mts` (from `autorecorder/`).
- Put downloaded CI runs and approved clips in `out/<YYYY-MM-DD>/runs/` and `out/<YYYY-MM-DD>/deliver/` (gitignored), in place of `3-output/<date>/`.
- Ports, CI settings, the rules and `autorecorder/core/` are set in the pipeline workspace: never edit them here; ask the owner.
