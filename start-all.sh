#!/usr/bin/env bash
# HARNESS: starts every Built-in Agent + Vue server on its harness ports (QA-RULES §4: never 3000/8000).
#   8480 Copilot Runtime (backend/server.ts; doc: 8200, set with the doc's own PORT override):
#        /api/copilotkit, -single, -supersede, -sqlite, local MCP stand-ins, /harness/*
#   8481 stand-in remote AG-UI agent (backend/harness/remote-agui-server.ts; doc: 8000), started by server.ts
#   5180 Vite (doc: 5173, set with vite --port; VITE_RUNTIME_URL points the app at 8480)
#   5181 Vite for frontend-genui/ (Components and surfaces page only; its main.ts plugins and provider would
#        change every other page, so the page's Vue tab runs as its own app; ADDED 2026-12-08)
#        It also serves the eight Components and surfaces sub-pages (src/subpages/, /<sub>[/<variant>]);
#        their runtime-url="/api/copilotkit" is proxied by vite.config.ts to 8480 (incl.
#        /api/copilotkit-genui-transports, generativeUI: true). No new server (ADDED 2026-12-08).
#   8482 the page's own Copilot Runtime (frontend-genui/server.ts; doc: 8200)
# No agent process: BuiltInAgent runs inside the runtime. Keys: backend/.env (OPENAI_API_KEY,
# CPK_INTELLIGENCE_API_KEY); see .env.example. A missing .env starts the servers without keys.
cd "$(dirname "$0")"
mkdir -p logs

(cd backend && PORT=8480 npx tsx server.ts > ../logs/runtime-8480.log 2>&1) &
(cd frontend && VITE_RUNTIME_URL=http://localhost:8480/api/copilotkit npx vite --port 5180 --strictPort > ../logs/vite-5180.log 2>&1) &
(cd frontend-genui && npx tsx --env-file-if-exists=../backend/.env server.ts > ../logs/genui-runtime-8482.log 2>&1) &  # ADDED: Components and surfaces runtime
(cd frontend-genui && npx vite > ../logs/vite-genui-5181.log 2>&1) &  # ADDED: Components and surfaces app
wait
