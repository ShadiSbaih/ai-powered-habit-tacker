# Backend

NestJS API for the AI Habit Tracker, written in strict TypeScript. The API keeps the existing MongoDB records, JWT bearer authentication, endpoint prefix, and client-facing response shapes.

## Modules

- auth: registration, login, current user, and profile settings
- habits: user-scoped create, update, archive, delete, and ordering
- logs: check-ins, UTC ranges, heatmap, and statistics
- AI: Gemini coaching and fallback responses
- health: API health status

Mongoose model names and collections remain User/users, Habit/habits, HabitLog/habitlogs, and AIInsight/aiinsights. The compound unique index on user, habit, and completed date remains in place. No data migration is required.

## Configuration

Copy .env.example to .env. Required values are MONGO_URI and JWT_SECRET. PORT defaults to 8000. GEMINI_API_KEY is optional for local operation; configure it to enable Gemini responses. CLIENT_URL accepts a comma-separated list of browser origins.

## Run from the repository root

- npm run dev: run the API in Nest watch mode alongside Vite
- npm run build -w backend: build the API
- npm run typecheck -w backend: strict TypeScript check
- npm run lint -w backend: lint API, tests, and seed script
- npm run test:unit: run date utility unit tests
- npm run test:e2e: run the HTTP API compatibility suite
- npm run seed: recreate the local demo user's sample data

The seed account is alex@timetoprogram.com with password password123. Seeding deletes and recreates habits, logs, and AI insights for that demo account only.

## Routes

All routes use the /api prefix.

- GET /api/health
- POST /api/auth/register, POST /api/auth/login, GET /api/auth/me, PUT /api/auth/profile
- GET/POST /api/habits, PUT /api/habits/reorder, PUT/DELETE /api/habits/:id, PUT /api/habits/:id/archive
- POST/DELETE /api/logs, GET /api/logs/today, GET /api/logs/range?start=YYYY-MM-DD&end=YYYY-MM-DD
- GET /api/logs/heatmap, GET /api/logs/stats, GET /api/logs/stats/:habitId
- POST /api/ai/weekly-report, /api/ai/suggest-habits, /api/ai/recovery-plan, /api/ai/chat, GET /api/ai/morning

Log dates are stored as YYYY-MM-DD strings. Range boundaries, today lookup, streaks, and the 90-day heatmap use UTC calendar dates. Existing stored date keys stay unchanged.