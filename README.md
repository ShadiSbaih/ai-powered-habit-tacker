# AI-Powered Habit Tracker

A habit tracker with a React TypeScript client, a NestJS API, MongoDB persistence, and optional Gemini coaching.

## Features

- Daily check-ins, streaks, habit creation and editing, archive, and drag-and-drop ordering
- Weekly and monthly analytics with a 90-day contribution heatmap
- Gemini weekly reports, chat, habit suggestions, recovery plans, and morning motivation
- JWT authentication with the existing browser localStorage session flow

## Workspace layout

- frontend: React 19, Vite, strict TypeScript, and the existing UI
- backend: NestJS modules for auth, habits, logs, AI, and health
- packages/contracts: shared request and response types

MongoDB remains the source of truth. The Nest schemas keep the existing collections and document IDs, so existing records need no migration. Date keys remain YYYY-MM-DD and date calculations use UTC.

## Local development

Requirements: Node.js 20.19 or newer, npm, and a reachable MongoDB instance.

1. Run npm install from the repository root.
2. Copy backend/.env.example to backend/.env and set MONGO_URI and JWT_SECRET. GEMINI_API_KEY is optional; AI routes return safe fallbacks when it is missing.
3. Copy frontend/.env.example to frontend/.env. The example points to http://localhost:8000/api.
4. Run npm run dev from the root. The client runs at http://localhost:5173 and the API at http://localhost:8000.

The local demo seed is available with npm run seed. It recreates the demo account's habits and logs, so it clears existing records for that demo account before inserting a 90-day sample history.

## Root commands

- npm run dev: run Vite and Nest in watch mode
- npm run build: build shared contracts, frontend, and backend
- npm run typecheck: run strict TypeScript checks
- npm run lint: lint frontend and backend TypeScript
- npm test: run Nest unit tests and HTTP API regression tests
- npm run test:unit: run backend unit tests
- npm run test:e2e: run API tests with in-memory fake repositories and mocked Gemini
- npm run seed: insert the local demo account and sample activity

## API compatibility

The API remains under the /api prefix. Authentication, habit CRUD/archive/reorder, log check-in/removal/today/range, stats, health, and AI routes retain their existing payloads. The heatmap returns 90 entries shaped as date/count pairs, matching the live API and UI.

The frontend base URL is configured through VITE_API_URL. The default API port is 8000.