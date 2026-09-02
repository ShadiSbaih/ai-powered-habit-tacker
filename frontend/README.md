# 🎨 AI Habit Tracker — Frontend Client

Modern, responsive web application for the AI-Powered Habit Tracker. Built with **React 19**, **Vite 8**, **Tailwind CSS v4**, **Recharts**, and **@dnd-kit**, delivering an engaging, gamified habit tracking and AI coaching experience.

---

## 📑 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Pages & Views](#pages--views)
- [Component Highlights](#component-highlights)
- [State Management & Contexts](#state-management--contexts)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [Development Scripts](#development-scripts)
- [API Communication](#api-communication)
- [Styling & Design System](#styling--design-system)

---

## 🔍 Overview

The frontend client offers a clean, frictionless interface for daily habit check-ins, multi-dimensional analytics, drag-and-drop habit prioritization, and interactive AI coaching. Powered by Google Gemini via the backend API, the client translates raw adherence data into actionable coaching advice, streak recovery roadmaps, and conversational intelligence.

---

## ✨ Key Features

- 🎯 **Daily Dashboard**:
  - Today's habit list with one-tap completion.
  - Circular progress ring displaying daily completion percentage.
  - Current streak counter and all-time best streak highlights.
  - Confetti burst animations (`canvas-confetti`) on habit completions.
  - Personalized morning motivation banner.
- 🖐️ **Drag-and-Drop Habit Ordering**:
  - Reorder habits using `@dnd-kit/core` and `@dnd-kit/sortable` with automatic backend persistence.
- 📈 **Rich Analytics & Data Visualizations**:
  - **GitHub-Style Contribution Heatmap**: 365-day visual density grid of completed habits.
  - **Weekly Performance Bar Chart**: Day-by-day completions over the week.
  - **Monthly Progress Bar Chart**: 30-day tracking trends.
  - **Category Breakdown**: Interactive donut/pie chart of habits by category.
- 🤖 **AI Intelligence Hub**:
  - **Weekly AI Coach Report**: Dynamic 7-day habit adherence analysis.
  - **Interactive AI Coach Chat**: Grounded conversational assistant answering questions about your habits.
  - **Smart Habit Recommender**: Questionnaire modal generating 3 custom habits aligned with your schedule.
  - **Streak Recovery Assistant**: Automatic 3-day recovery roadmap when a streak slips.
- 🌓 **Dark & Light Mode**: Seamless theme switching with system preference detection and localStorage persistence.
- 📱 **Mobile-Optimized Responsive Design**: Desktop sidebar and mobile bottom navigation drawer for seamless multi-device usage.

---

## 🛠 Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vite.dev/)
- **Routing**: [React Router DOM v6](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Visualizations**: [Recharts](https://recharts.org/)
- **Drag and Drop**: [@dnd-kit/core](https://dndkit.com/) & [@dnd-kit/sortable](https://dndkit.com/)
- **Delight & Animations**: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
- **Icons**: [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- **Markdown Rendering**: [react-markdown](https://github.com/remarkjs/react-markdown)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Date Helpers**: [date-fns](https://date-fns.org/)

---

## 📁 Project Architecture

```
frontend/
├── public/                   # Static assets (favicons, icons)
├── src/
│   ├── api/
│   │   └── axios.js          # Configured Axios instance with auth interceptors
│   ├── assets/               # Local images, SVG illustrations
│   ├── components/           # Reusable UI elements
│   │   ├── AIChat.jsx        # Conversational AI assistant interface
│   │   ├── AIWeeklyReport.jsx# Weekly AI review display
│   │   ├── AppLayout.jsx     # Master layout with sidebar & mobile navigation
│   │   ├── CategoryPieChart.jsx # Category breakdown donut chart
│   │   ├── HabitForm.jsx     # Create/edit habit modal form
│   │   ├── HabitStatsCard.jsx# Individual habit metric card
│   │   ├── HabitSuggestionModal.jsx # AI habit recommendation flow
│   │   ├── HeatmapChart.jsx  # 365-day activity heatmap grid
│   │   ├── LoadingSpinner.jsx# Animated loading state
│   │   ├── Markdown.jsx      # Styled markdown viewer for AI outputs
│   │   ├── MobileNav.jsx     # Responsive bottom navigation bar
│   │   ├── Modal.jsx         # Accessible modal dialog container
│   │   ├── MonthlyBarChart.jsx # 30-day completion bar chart
│   │   ├── MorningMotivation.jsx # Daily motivational quote banner
│   │   ├── OrbitingHabits.jsx# Hero graphic with orbiting category icons
│   │   ├── ProgressRing.jsx  # SVG circular progress indicator
│   │   ├── ProtectedRoute.jsx# Auth route guard
│   │   ├── Sidebar.jsx       # Desktop navigational sidebar with theme toggle
│   │   ├── StreakRecoveryCard.jsx # AI recovery guide for broken streaks
│   │   ├── SummaryCards.jsx  # Metric stat tiles (active, streaks, rate)
│   │   ├── TodayHabitCard.jsx# Check-in card with confetti trigger
│   │   ├── WeeklyBarChart.jsx# 7-day completion bar chart
│   │   └── WeeklyGrid.jsx    # Matrix view of habits across 7 days
│   ├── context/
│   │   ├── AuthContext.jsx   # Global user auth state and login/logout methods
│   │   └── ThemeContext.jsx  # Light/dark theme toggle and HTML class management
│   ├── pages/
│   │   ├── Dashboard.jsx     # Primary daily habit tracking hub
│   │   ├── Habits.jsx        # Habit inventory & drag-and-drop manager
│   │   ├── Insights.jsx      # AI Hub (chat, weekly report, recovery)
│   │   ├── Landing.jsx       # Marketing landing page
│   │   ├── Login.jsx         # User login form
│   │   ├── Register.jsx      # New user registration
│   │   ├── Stats.jsx         # Analytics charts, heatmap, and deep dives
│   │   └── Weekly.jsx        # 7-day grid tracking overview
│   ├── utils/                # Date formatting and helper functions
│   ├── App.jsx               # Application route definitions
│   ├── index.css             # Tailwind CSS imports & global custom styles
│   └── main.jsx              # DOM entry point with context providers
├── .env                      # Local environment configuration (gitignored)
├── .env.example              # Frontend environment variables template
├── package.json              # Frontend dependencies and scripts
└── vite.config.js            # Vite configuration
```

---

## 🖥 Pages & Views

| Route | Page Component | Access | Description |
| :--- | :--- | :--- | :--- |
| `/` | `Landing.jsx` | Public | Interactive hero presentation, product tour, feature overview |
| `/login` | `Login.jsx` | Public | Secure credentials login with validation |
| `/register` | `Register.jsx` | Public | User signup with instant token creation |
| `/dashboard` | `Dashboard.jsx` | Protected | Today's check-ins, circular progress ring, quick stats, morning kick-off |
| `/habits` | `Habits.jsx` | Protected | Habit catalog, add/edit modals, category filtering, drag-and-drop reordering |
| `/weekly` | `Weekly.jsx` | Protected | Matrix grid view of habit completion over the past 7 days |
| `/insights` | `Insights.jsx` | Protected | AI Weekly Report, AI chat assistant, streak recovery, habit suggestions |
| `/stats` | `Stats.jsx` | Protected | Contribution heatmap, Recharts trends, completion rates, category share |

---

## 🧩 Component Highlights

- **`TodayHabitCard`**: Renders habit name, emoji icon, category badge, and interactive check-in button with immediate optimistic state update and celebratory confetti.
- **`HeatmapChart`**: Generates a GitHub-style 52-week calendar grid, color-coded by daily completion density with hover tooltips.
- **`AIChat`**: Chat interface with quick prompt chips (e.g. *"What is my best performing habit?"*), typing states, and markdown-formatted responses.
- **`HabitForm`**: Customizer modal allowing users to pick colors, emoji icons, categories, frequency, and target days per week.
- **`OrbitingHabits`**: CSS-animated concentric orbit visual featured on the landing page representing interconnected lifestyle habits.

---

## 🌐 State Management & Contexts

### `AuthContext`
- Stores current user details and JWT token in `localStorage`.
- Exposes `login(email, password)`, `register(name, email, password)`, `logout()`, and `updateProfile(data)`.
- Automatically attaches token to Axios requests.

### `ThemeContext`
- Toggles between `dark` and `light` themes.
- Syncs with the `dark` class on the root `<html>` element.
- Remembers theme choice in `localStorage.theme` with fallback to `prefers-color-scheme`.

---

## ⚙️ Environment Variables

Create a `.env` file in the `frontend/` directory:

```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | **Yes** | `http://localhost:8000/api` | Base URL pointing to the running backend API |

---

## 🚀 Installation & Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Verify `.env` configuration**:
   Ensure `VITE_API_URL` points to your backend (default: `http://localhost:8000/api`).

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

5. **Build for production**:
   ```bash
   npm run build
   ```

6. **Preview production build locally**:
   ```bash
   npm run preview
   ```

---

## 📜 Development Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server with Hot Module Replacement (HMR) |
| `npm run build` | Compiles optimized production bundle into `dist/` |
| `npm run preview` | Runs a local static server to test the production build |
| `npm run lint` | Runs ESLint to inspect code quality and syntax |

---

## 📡 API Communication

All communication with the backend is abstracted via `src/api/axios.js`:
- **Base URL**: Set dynamically via `import.meta.env.VITE_API_URL`.
- **Request Interceptor**: Automatically injects `Authorization: Bearer <token>` into outgoing requests if a token exists in `localStorage`.
- **Response Interceptor**: Catches `401 Unauthorized` responses and automatically clears session state to redirect to `/login`.

---

## 🎨 Styling & Design System

- **Tailwind CSS v4**: Utilizes modern `@theme` variables, utility-first layout classes, and smooth color transitions.
- **Glassmorphism & Depth**: Subtle backdrop filters (`backdrop-blur-md`), dark border accents, and card glows.
- **Visual Hierarchy**: Curated color palette featuring rich indigo, sky blue, emerald, amber, and violet accents tailored for habit categories.
