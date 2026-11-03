# Frontend

React 19 single-page app using Vite and strict TypeScript. It keeps the existing dashboard, habit manager, weekly view, analytics, Gemini coaching, theme, responsive navigation, and localStorage auth flow.

## Local development

Run npm install from the repository root, copy .env.example to .env, then run npm run dev from the root. Vite serves the UI at http://localhost:5173; the browser sends API requests to the configured Nest server URL.

Set VITE_API_URL to the Nest API base path. The default is http://localhost:8000/api. Requests automatically include the JWT bearer token from localStorage; a 401 clears the local session and redirects to login.

## Scripts

- npm run dev -w frontend: Vite development server
- npm run build -w frontend: strict TypeScript build and optimized Vite bundle
- npm run typecheck -w frontend: strict TypeScript check
- npm run lint -w frontend: ESLint

The dashboard and statistics views show the live 90-day heatmap. Shared API request and response types are imported from packages/contracts.
