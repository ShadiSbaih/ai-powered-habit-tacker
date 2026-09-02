# 🌟 AI-Powered Habit Tracker

> An intelligent, full-stack habit tracking and personal growth platform built with the **MERN Stack** (MongoDB, Express, React 19, Node.js) and supercharged with **Google Gemini AI**.

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?logo=google&logoColor=white)](https://aistudio.google.com/)

---

## 📑 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Quick Start Guide](#quick-start-guide)
  - [1. Prerequisites](#1-prerequisites)
  - [2. Clone & Setup](#2-clone--setup)
  - [3. Configure Environment Variables](#3-configure-environment-variables)
  - [4. Seed Sample Data (Optional but Recommended)](#4-seed-sample-data-optional-but-recommended)
  - [5. Run the Application](#5-run-the-application)
- [Demo Account Credentials](#demo-account-credentials)
- [AI Coaching Capabilities](#ai-coaching-capabilities)
- [Detailed Sub-module Documentation](#detailed-sub-module-documentation)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Contributing & License](#contributing--license)

---

## 💡 Overview

Building lasting habits requires more than basic checkboxes—it requires consistency, insight into behavioral patterns, and encouragement when life disrupts your routine.

**AI-Powered Habit Tracker** combines modern gamified habit management with **Google Gemini AI** to deliver personalized weekly retrospectives, empathetic 3-day recovery roadmaps when streaks break, custom habit recommendations based on personal energy patterns, and interactive conversational analytics grounded directly in your habit data.

---

## ✨ Key Features

### 📅 Smart Daily Tracking & Gamification
- **One-Tap Check-ins**: Check off habits with instant visual feedback and celebratory confetti (`canvas-confetti`).
- **Dynamic Circular Progress**: Real-time completion progress ring displaying daily target status.
- **Streak Protection & Tracking**: Automatically calculates current active streaks and all-time records.
- **Morning Motivation**: Uplifting kick-off message customized daily.

### 🖐️ Intuitive Habit Management
- **Drag-and-Drop Reordering**: Seamlessly prioritize habits with smooth drag-and-drop powered by `@dnd-kit`.
- **Rich Customization**: Custom emoji icons, vibrant color palettes, categories, and target frequencies (daily vs. weekly goals).
- **Soft Archiving**: Archive inactive habits without losing historical completion analytics.

### 📊 Deep Visual Analytics
- **GitHub-Style Contribution Heatmap**: 365-day color-graded activity grid showing daily completion density.
- **Multi-Period Bar Charts**: Weekly day-by-day and 30-day adherence trends powered by Recharts.
- **Category Share Breakdown**: Donut chart visualizing time investment across Health, Fitness, Mindfulness, Learning, and more.

### 🤖 Gemini AI Coaching Suite
- **AI Weekly Coach**: Analyzes your past 7 days of logs to identify strengths, bottlenecks, and tailored encouragement.
- **Streak Recovery Engine**: Empathetic 3-day recovery roadmap when a streak slips to get you back on track without guilt.
- **Smart Habit Recommender**: Diagnostic questionnaire matching habits to your lifestyle and energy peaks.
- **Conversational Habit Assistant**: Natural language Q&A grounded strictly in your real tracking metrics.

### 🌗 Modern UI/UX
- **Dark & Light Modes**: System-aware theme switcher with persistent user preferences.
- **Responsive Navigation**: Desktop sidebar and mobile bottom drawer for a fluid experience on any screen.

---

## 🏗 System Architecture

```mermaid
graph TD
    User([User Browser])
    
    subgraph Frontend ["Frontend Client (React 19 + Vite + Tailwind)"]
        UI[Pages & Components]
        Context[Auth & Theme Contexts]
        AxiosClient[Axios Client with JWT Interceptors]
    end
    
    subgraph Backend ["Backend API (Node.js + Express)"]
        Server[Express Server :8000]
        AuthMW[JWT Auth Middleware]
        Controllers[Habit, Log & AI Controllers]
        GeminiService[Google GenAI Client]
    end
    
    subgraph Database ["Data Store"]
        MongoDB[(MongoDB Database)]
    end
    
    subgraph ExternalAI ["Google Cloud AI"]
        GeminiAPI[Gemini 2.5 Flash Model]
    end

    User <--> UI
    UI --> Context
    Context --> AxiosClient
    AxiosClient <-->|REST API / JSON| Server
    Server --> AuthMW
    AuthMW --> Controllers
    Controllers <-->|Mongoose ODM| MongoDB
    Controllers <-->|@google/genai SDK| GeminiService
    GeminiService <-->|Prompt & Grounded Data| GeminiAPI
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router DOM 6, Tailwind CSS v4, Recharts, @dnd-kit, canvas-confetti, Lucide Icons |
| **Backend** | Node.js (ESM), Express.js 4, Mongoose 8, JSON Web Tokens (JWT), bcryptjs, date-fns, cors, dotenv |
| **AI / LLM** | Google Gen AI SDK (`@google/genai`), Google Gemini 2.5 Flash |
| **Database** | MongoDB (Local Community Server or MongoDB Atlas) |

---

## 📁 Repository Structure

```
ai-powered-habit-tacker/
├── backend/                  # Express REST API & Database Models
│   ├── config/               # Database connection setup
│   ├── controllers/          # Business logic (AI, Auth, Habits, Logs)
│   ├── middleware/           # JWT auth and error handling
│   ├── models/               # Mongoose Schemas (User, Habit, HabitLog, AIInsight)
│   ├── routes/               # API endpoint definitions
│   ├── scripts/              # Realistic 60-day demo database seeder
│   ├── utils/                # Date math & Gemini AI client integration
│   ├── .env.example          # Backend environment template
│   ├── package.json          # Backend dependencies
│   ├── README.md             # In-depth Backend API documentation
│   └── server.js             # API entry point
│
├── frontend/                 # React 19 Single Page Application
│   ├── src/
│   │   ├── api/              # Axios HTTP instance with auth interceptors
│   │   ├── components/       # UI components, modals, charts, AI chat
│   │   ├── context/          # Auth and Theme React Contexts
│   │   ├── pages/            # Dashboard, Habits, Insights, Stats, Weekly, Landing
│   │   ├── index.css         # Global design system & Tailwind CSS rules
│   │   └── App.jsx           # Client router setup
│   ├── .env.example          # Frontend environment template
│   ├── package.json          # Frontend dependencies
│   ├── README.md             # In-depth Frontend documentation
│   └── vite.config.js        # Vite build configuration
│
└── README.md                 # Root documentation (this file)
```

---

## 🚀 Quick Start Guide

Follow these steps to run the complete project locally.

### 1. Prerequisites
- **Node.js**: v18.0.0 or later installed (`node -v`)
- **npm**: v9.0.0 or later (`npm -v`)
- **MongoDB**: A running local MongoDB instance (`mongodb://localhost:27017`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **Google AI Studio Key** *(Optional for AI features)*: Free API key from [Google AI Studio](https://aistudio.google.com/)

---

### 2. Clone & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-powered-habit-tacker
```

---

### 3. Configure Environment Variables

#### Backend Configuration:
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` with your preferred settings:
```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/habit-tracker
JWT_SECRET=super_secret_jwt_key_replace_in_production
JWT_EXPIRES_IN=30d
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
CLIENT_URL=http://localhost:5173
```

#### Frontend Configuration:
```bash
cd ../frontend
cp .env.example .env
```
Ensure `frontend/.env` points to the backend port:
```env
VITE_API_URL=http://localhost:8000/api
```

---

### 4. Seed Sample Data (Optional but Recommended)

To immediately explore the dashboard with rich charts, active streaks, and AI reports, run the built-in database seeder:

```bash
cd ../backend
npm install
npm run seed
```

This populates the database with:
- 5 habits across diverse categories
- 60 days of continuous completion logs
- Pre-calculated streaks and realistic break points to test AI recovery

---

### 5. Run the Application

Open two terminal windows:

#### Terminal 1 — Start Backend:
```bash
cd backend
npm install   # If not run previously
npm run dev
```
Backend will be listening at **`http://localhost:8000`**.

#### Terminal 2 — Start Frontend:
```bash
cd frontend
npm install
npm run dev
```
Frontend will be running at **`http://localhost:5173`**.

Open your browser and navigate to **[http://localhost:5173](http://localhost:5173)**.

---

## 👤 Demo Account Credentials

If you ran `npm run seed`, log in with the demo account:

| Field | Value |
| :--- | :--- |
| **Email** | `alex@timetoprogram.com` |
| **Password** | `password123` |
| **Name** | Alex Rivera |

*(Alternatively, click **Get Started** on the landing page to register a brand-new account).*

---

## 🤖 AI Coaching Capabilities

The system uses custom-crafted prompts and structured output models with Gemini:

1. **Weekly Retrospective (`/api/ai/weekly-report`)**:
   Provides an encouraging analysis summarizing your completion rates, praising consistency, and flagging areas needing attention.
2. **Habit Discovery (`/api/ai/suggest-habits`)**:
   Considers your productivity peak (e.g. morning vs. night), lifestyle aspirations, and obstacles to output 3 actionable, structured habits.
3. **Streak Recovery (`/api/ai/recovery-plan`)**:
   Provides immediate psychological and tactical support with a realistic 3-day rebound plan when you miss a habit.
4. **Context-Grounded Chat (`/api/ai/chat`)**:
   Answers questions like *"What habit did I struggle with the most last week?"* using strictly your historical habit logs.

---

## 📚 Detailed Sub-module Documentation

For deeper architectural breakdowns, request/response schema specifications, and component guides, refer to the dedicated READMEs:

- 📖 **[Backend README](file:///d:/AI%20Powerd%20Apps/ai-powered-habit-tacker/backend/README.md)**: Full REST API specs, controller designs, data schemas, and seeding details.
- 🎨 **[Frontend README](file:///d:/AI%20Powerd%20Apps/ai-powered-habit-tacker/frontend/README.md)**: Component hierarchy, state contexts, chart integrations, and styling system.

---

## ❓ Troubleshooting & FAQ

<details>
<summary><b>1. AI features return "AI features are disabled"</b></summary>
Ensure you have obtained a Gemini API key from <a href="https://aistudio.google.com/">Google AI Studio</a> and pasted it into <code>backend/.env</code> as <code>GEMINI_API_KEY</code>. Restart the backend server with <code>npm run dev</code> after editing <code>.env</code>.
</details>

<details>
<summary><b>2. MongoDB connection fails</b></summary>
Verify that your local MongoDB daemon is running (<code>mongod</code> or Windows Service), or verify your MongoDB Atlas IP whitelist allows your IP address (or <code>0.0.0.0/0</code> for development).
</details>

<details>
<summary><b>3. CORS error in the browser console</b></summary>
Verify that <code>CLIENT_URL</code> in <code>backend/.env</code> includes your frontend URL (e.g., <code>http://localhost:5173</code>). The backend automatically permits standard localhost origins during development.
</details>

<details>
<summary><b>4. Frontend shows 500 error when completing a habit</b></summary>
Make sure you are logged in with a valid JWT token. If you re-seeded the database while keeping old local storage tokens, log out and log back in to refresh your user session.
</details>

---

## 📄 License & Acknowledgments

This project is licensed under the **MIT License**.

- Built with [Google Gemini](https://ai.google.dev/)
- Icons courtesy of [Lucide](https://lucide.dev/)
- Visualizations powered by [Recharts](https://recharts.org/)
