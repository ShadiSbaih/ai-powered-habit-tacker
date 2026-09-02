# 🚀 AI Habit Tracker — Backend API

Robust RESTful API for the AI-Powered Habit Tracker application. Built with **Node.js (ES Modules)**, **Express**, **MongoDB & Mongoose**, and powered by **Google Gemini AI** via the official `@google/genai` SDK.

---

## 📑 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [Database Seeding](#database-seeding)
- [API Reference](#api-reference)
  - [Health Check](#health-check)
  - [Authentication](#authentication)
  - [Habits](#habits)
  - [Habit Logs & Stats](#habit-logs--stats)
  - [AI Coaching & Insights](#ai-coaching--insights)
- [AI Integration Details](#ai-integration-details)
- [CORS & Security](#cors--security)
- [Scripts](#scripts)

---

## 🔍 Overview

The backend service handles user identity, habit lifecycle management, daily check-in logging, statistical calculations (streaks, completion rates, 365-day heatmaps), and generative AI interactions. It interfaces directly with Google's Gemini models to provide personalized weekly coaching, custom streak recovery plans, habit recommendation engines, and context-grounded conversational analysis.

---

## 🛠 Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules `type: module`)
- **Web Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) ODM
- **AI Engine**: [Google Gen AI SDK](https://www.npmjs.com/package/@google/genai) (`@google/genai`, default: `gemini-2.5-flash`)
- **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/) & [bcryptjs](https://www.npmjs.com/package/bcryptjs)
- **Date Utilities**: [date-fns](https://date-fns.org/)
- **CORS**: [cors](https://www.npmjs.com/package/cors)
- **Development**: [Nodemon](https://nodemon.io/)

---

## ✨ Features

- 🔐 **JWT-Based Authentication**: Secure registration, login, hashed passwords with bcryptjs, and token validation middleware.
- 📋 **Complete Habit Management**: Create, edit, soft-archive, delete, and reorder habits with drag-and-drop order persistence.
- 📅 **Habit Log Tracking**: Check in / toggle completion with `YYYY-MM-DD` date keys, unique compound index per user/habit/date.
- 📊 **Advanced Analytics Engine**:
  - Current streak and all-time best streak calculations.
  - Overall and per-habit completion percentages.
  - 365-day activity heatmap aggregation.
  - Date-range completion queries.
- 🤖 **Google Gemini AI Integration**:
  - **Weekly Coach Report**: Synthesizes 7-day adherence data into an encouraging, actionable review.
  - **Smart Habit Suggestions**: Recommends 3 structured habits based on user goals, productivity peak, and past obstacles.
  - **Streak Recovery Plan**: Generates empathetic 3-day recovery roadmaps when a streak breaks.
  - **Interactive AI Chat**: Context-aware habit coach answering questions grounded strictly in the user's habit history.
  - **Morning Motivation**: Quick daily motivational kickoff message.
- 🌱 **Rich Database Seeder**: Generates 60 days of historical logs, multiple habits across categories, and a ready-to-test user account.

---

## 📁 Folder Structure

```
backend/
├── config/
│   └── db.js                 # MongoDB connection logic
├── controllers/
│   ├── aiController.js       # Gemini AI prompts and endpoint handlers
│   ├── authController.js     # User registration, login, and profile
│   ├── habitController.js    # CRUD and habit reordering
│   └── logController.js      # Check-ins, stats, and heatmap queries
├── middleware/
│   ├── auth.js               # JWT bearer token verification
│   └── errorHandler.js       # Centralized 404 & 500 error handlers
├── models/
│   ├── AIInsight.js          # Stored AI generation history
│   ├── Habit.js              # Habit schema (name, category, frequency, etc.)
│   ├── HabitLog.js           # Daily completion logs (userId + habitId + date)
│   └── User.js               # User schema with bcrypt password hashing
├── routes/
│   ├── ai.js                 # /api/ai endpoints
│   ├── auth.js               # /api/auth endpoints
│   ├── habit.js              # /api/habits endpoints
│   └── logs.js               # /api/logs endpoints
├── scripts/
│   └── seed.js               # 60-day historical data seeder
├── utils/
│   ├── aiService.js          # GoogleGenAI client setup and system prompts
│   └── dateHelpers.js        # Date formatting, streak, and range helpers
├── .env                      # Local environment configuration (gitignored)
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── server.js                 # Express application entry point
```

---

## 📋 Prerequisites

Before running the backend, make sure you have:

- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local MongoDB instance or [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- [Google AI Studio API Key](https://aistudio.google.com/) for Gemini features

---

## ⚙️ Environment Variables

Create a `.env` file in the `backend/` directory by copying `.env.example`:

```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `8000` | HTTP port the Express server listens on |
| `MONGO_URI` | **Yes** | `—` | MongoDB connection URI (`mongodb://localhost:27017/habit-tracker` or MongoDB Atlas URI) |
| `JWT_SECRET` | **Yes** | `—` | Secret key for signing and verifying JWT tokens |
| `JWT_EXPIRES_IN` | No | `30d` | Lifetime of the issued JWT token |
| `GEMINI_API_KEY` | Optional* | `—` | API key from Google AI Studio. (*Required to enable AI endpoints) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model name used for AI generations |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed frontend origin for CORS (comma-separated for multiples) |

> ℹ️ **Note**: If `GEMINI_API_KEY` is not set, the server runs normally, but AI endpoints return a friendly fallback message instructing you to configure the key.

---

## 🚀 Installation & Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Ensure `.env` exists and contains valid `MONGO_URI` and `JWT_SECRET`.

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   The server will start at `http://localhost:8000`.

5. **Start in production mode**:
   ```bash
   npm start
   ```

---

## 🌱 Database Seeding

The backend includes a comprehensive seeding script that wipes existing data for a demo account and creates a realistic 60-day tracking history across multiple habit categories (Health, Fitness, Learning, Mindfulness).

Run the seed command from `backend/`:

```bash
npm run seed
```

### Pre-configured Demo Account:
- **Email**: `alex@timetoprogram.com`
- **Password**: `password123`
- **Name**: `Alex Rivera`

The seeder populates:
- 5 pre-configured habits with custom colors, emojis, and targets
- 60 days of historical completion logs with realistic adherence rates
- Active streaks, broken streaks (for testing AI Recovery Plans), and heatmap data

---

## 📡 API Reference

All protected endpoints require the HTTP header:
```http
Authorization: Bearer <your_jwt_token>
```

### Health Check

#### `GET /api/health`
Checks server status.
- **Auth**: Public
- **Response**:
  ```json
  {
    "status": "ok",
    "time": "2026-09-05T11:24:00.000Z"
  }
  ```

---

### Authentication

#### `POST /api/auth/register`
Register a new user account.
- **Auth**: Public
- **Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securePassword123"
  }
  ```
- **Response**: `201 Created` with user object and JWT `token`.

#### `POST /api/auth/login`
Authenticate an existing user.
- **Auth**: Public
- **Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "securePassword123"
  }
  ```
- **Response**: `200 OK` with user object and JWT `token`.

#### `GET /api/auth/me`
Retrieve currently logged-in user profile.
- **Auth**: Required
- **Response**: `200 OK` with user object (excluding password).

#### `PUT /api/auth/profile`
Update user profile settings (e.g. name, morning motivation preference).
- **Auth**: Required
- **Body**:
  ```json
  {
    "name": "Jane D.",
    "morningMotivation": true
  }
  ```
- **Response**: `200 OK` with updated user object.

---

### Habits

#### `GET /api/habits`
Get all active (non-archived) habits for the authenticated user, sorted by `order`.
- **Auth**: Required
- **Query Params**: `?includeArchived=true` (optional)
- **Response**: `200 OK` with an array of habit objects.

#### `POST /api/habits`
Create a new habit.
- **Auth**: Required
- **Body**:
  ```json
  {
    "name": "Drink 2L Water",
    "description": "Daily hydration goal",
    "category": "Health",
    "frequency": "daily",
    "targetDays": 7,
    "color": "#0ea5e9",
    "icon": "💧"
  }
  ```
- **Response**: `201 Created` with created habit.

#### `PUT /api/habits/:id`
Update an existing habit.
- **Auth**: Required
- **Body**: Partial or complete habit fields.
- **Response**: `200 OK` with updated habit.

#### `DELETE /api/habits/:id`
Permanently delete a habit and cascade-delete all its associated logs.
- **Auth**: Required
- **Response**: `200 OK` `{"message": "Habit removed"}`.

#### `PUT /api/habits/:id/archive`
Toggle habit archived state.
- **Auth**: Required
- **Response**: `200 OK` with updated habit.

#### `PUT /api/habits/reorder`
Persist custom drag-and-drop order for habits.
- **Auth**: Required
- **Body**:
  ```json
  {
    "habitIds": ["66d8...", "66d9...", "66da..."]
  }
  ```
- **Response**: `200 OK` `{"message": "Habits reordered"}`.

---

### Habit Logs & Stats

#### `POST /api/logs`
Mark a habit completed for a specific date.
- **Auth**: Required
- **Body**:
  ```json
  {
    "habitId": "66d8...",
    "date": "2026-09-05",
    "notes": "Optional completion note"
  }
  ```
- **Response**: `201 Created` with created log entry.

#### `DELETE /api/logs`
Unmark/remove completion for a habit on a specific date.
- **Auth**: Required
- **Body**:
  ```json
  {
    "habitId": "66d8...",
    "date": "2026-09-05"
  }
  ```
- **Response**: `200 OK` `{"message": "Log removed"}`.

#### `GET /api/logs/today`
Fetch all habit IDs completed today (`YYYY-MM-DD`).
- **Auth**: Required
- **Response**: `200 OK` with an array of habit ID strings.

#### `GET /api/logs/range`
Fetch logs within a date interval.
- **Auth**: Required
- **Query Params**: `?startDate=2026-09-01&endDate=2026-09-05`
- **Response**: `200 OK` with matching log array.

#### `GET /api/logs/heatmap`
Fetch a 365-day dictionary mapping `YYYY-MM-DD` to the count of habits completed on that day.
- **Auth**: Required
- **Response**: `200 OK` `{"2026-09-01": 4, "2026-09-02": 5, ...}`.

#### `GET /api/logs/stats`
Returns aggregated statistics for all habits (total completions, overall completion rate, active habits count, streak leaders).
- **Auth**: Required
- **Response**: `200 OK`.

#### `GET /api/logs/stats/:habitId`
Returns deep analytics for a specific habit:
- Current streak
- Best streak
- Total completions
- Last 30 days completion rate
- Last completed date

---

### AI Coaching & Insights

#### `POST /api/ai/weekly-report`
Generates an AI weekly progress review based on the user's past 7 days of actual completion logs.
- **Auth**: Required
- **Response**: `200 OK`
  ```json
  {
    "content": "You had a strong week with 'Drink 2L of water' (7/7 days)! While 'Morning run' faced some challenges midweek..."
  }
  ```

#### `POST /api/ai/suggest-habits`
Generates 3 structured habit recommendations.
- **Auth**: Required
- **Body**:
  ```json
  {
    "goals": "Improve fitness and focus",
    "productiveTime": "Morning",
    "struggles": "Procrastination and tiredness in afternoons"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "suggestions": [
      {
        "name": "10-Min Morning Stretch",
        "description": "Gentle full-body mobility upon waking",
        "frequency": "daily",
        "category": "Fitness",
        "icon": "🧘",
        "reason": "Builds momentum right during your peak morning energy window."
      }
    ]
  }
  ```

#### `POST /api/ai/recovery-plan`
Creates an empathetic 3-day recovery plan after breaking a streak.
- **Auth**: Required
- **Body**:
  ```json
  {
    "habitId": "66d8...",
    "habitName": "Morning run",
    "brokenStreak": 14
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "plan": "Breaking a 14-day streak hurts, but momentum isn't lost..."
  }
  ```

#### `POST /api/ai/chat`
Answers user questions strictly using their real habit data as grounding context.
- **Auth**: Required
- **Body**:
  ```json
  {
    "message": "Which habit do I miss the most on weekends?"
  }
  ```
- **Response**: `200 OK` with assistant response.

#### `GET /api/ai/morning`
Generates a concise, uplifting morning kickoff message tailored to today's pending habits.
- **Auth**: Required
- **Response**: `200 OK` `{"message": "..."}`.

---

## 🧠 AI Integration Details

The backend leverages the official `@google/genai` SDK:
- **Client Instantiation**: Cached singleton client in `utils/aiService.js`.
- **System Prompts**: Specialized system instructions for coaching, structured JSON parsing for habit recommendations, and context-bound chat assistant behavior.
- **Resilience**:
  - Automatically cleans markdown code fences (` ```json `) when parsing structured responses.
  - Safe error handling: If the API key is missing or quota is exceeded, informative fallbacks are returned without crashing the server.

---

## 🔒 CORS & Security

- **CORS**: Dynamically matches origins against `CLIENT_URL` (supports comma-separated origins) and automatically permits `localhost` / `127.0.0.1` origins during local development.
- **Data Protection**: Passwords are never stored in plain text (10-round bcrypt salt). Mongoose `toJSON` transforms automatically strip passwords from responses.
- **Input Sanitization**: Request bodies are parsed with size limits (`1mb`).

---

## 📜 Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts server with `nodemon` for auto-reloading |
| `npm start` | Runs server with standard `node server.js` |
| `npm run seed` | Seeds database with 60-day demo history |
