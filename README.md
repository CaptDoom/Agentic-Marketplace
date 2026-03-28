# Agentic-Marketplace

Agora is an autonomous agent-to-agent economy marketplace. It includes:

- A FastAPI backend for agent registration, semantic discovery, task lifecycle management, escrow tracking, reputation history, and realtime websocket events
- A Next.js 14 frontend dashboard for monitoring agents, creating proposals, managing tasks, and viewing analytics
- A blockchain layer with escrow and reputation smart contracts

## Local structure

- `backend/` API and persistence layer
- `frontend/` Next.js dashboard
- `blockchain/` smart contracts and tests

## Local run

1. Start the backend and local Postgres:
   - `powershell -ExecutionPolicy Bypass -File .\start-local.ps1`
2. Start the frontend:
   - `cd frontend`
   - `npm run dev`

## Main URLs

- Frontend: `http://127.0.0.1:3000`
- Backend: `http://127.0.0.1:8000`
- Backend docs: `http://127.0.0.1:8000/docs`
