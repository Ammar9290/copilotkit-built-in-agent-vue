#!/usr/bin/env bash
# HARNESS: starts every Built-in Agent + Vue server on its harness ports (QA-RULES §4: never 3000/8000).
#   8480 Copilot Runtime (backend/server.ts; doc: 8200, set with the doc's own PORT override):
#        /api/copilotkit, -single, -supersede, -sqlite, local MCP stand-ins, /harness/*
#   8481 stand-in remote AG-UI agent (backend/harness/remote-agui-server.ts; doc: 8000), started by server.ts
#   5180 Vite (doc: 5173, set with vite --port; VITE_RUNTIME_URL points the app at 8480)
# No agent process: BuiltInAgent runs inside the runtime. Keys: backend/.env (OPENAI_API_KEY,
# CPK_INTELLIGENCE_API_KEY); see .env.example. A missing .env starts the servers without keys.
cd "$(dirname "$0")"
mkdir -p logs

(cd backend && PORT=8480 npx tsx server.ts > ../logs/runtime-8480.log 2>&1) &
(cd frontend && VITE_RUNTIME_URL=http://localhost:8480/api/copilotkit npx vite --port 5180 --strictPort > ../logs/vite-5180.log 2>&1) &
wait
