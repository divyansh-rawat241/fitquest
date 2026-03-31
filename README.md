# FitQuest – Gamified Fitness Tracker & Diet Planner

A full-stack, production-ready web application with:
- **React + Vite** frontend (Tailwind CSS, React Router, Axios, Recharts)
- **Node.js + Express** REST API backend
- **PostgreSQL** relational database with full ORM-free raw SQL

---

## 📁 Project Structure

```
fitquest/
├── backend/
│   ├── database/
│   │   ├── db.js              # PostgreSQL connection pool
│   │   ├── schema.sql         # Full relational schema (CREATE TABLE statements)
│   │   └── seed.sql           # Demo data (users, workouts, meals, etc.)
│   ├── middleware/
│   │   ├── auth.js            # JWT protect middleware
│   │   └── errorHandler.js    # Global error handler
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── workoutController.js
│   │   ├── mealController.js
│   │   ├── recipeController.js
│   │   ├── gamificationController.js
│   │   ├── analyticsController.js
│   │   └── socialController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── workouts.js
│   │   ├── meals.js
│   │   ├── recipes.js
│   │   ├── gamification.js
│   │   ├── analytics.js
│   │   └── social.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/AppLayout.jsx    # Sidebar + layout shell
    │   │   └── ui/index.jsx            # Reusable UI primitives
    │   ├── context/AuthContext.jsx     # JWT + user state
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── WorkoutPlanPage.jsx
    │   │   ├── StartWorkoutPage.jsx
    │   │   ├── DietPlannerPage.jsx
    │   │   ├── RecipesPage.jsx
    │   │   ├── GroceryListPage.jsx
    │   │   ├── AnalyticsPage.jsx
    │   │   ├── GamificationPage.jsx
    │   │   ├── SocialPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── utils/api.js                # Axios instance with JWT interceptors
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm ≥ 9

---

### 1. Database Setup

```bash
# Create database
createdb fitquest

# Or using psql
psql -U postgres -c "CREATE DATABASE fitquest;"

# Apply schema
psql -U postgres -d fitquest -f backend/database/schema.sql

# Seed demo data
psql -U postgres -d fitquest -f backend/database/seed.sql
```

---

### 2. Backend Setup

```bash
cd backend
npm install

# Create environment file
cp .env.example .env
# Edit .env and set DATABASE_URL, JWT_SECRET, etc.

# Start development server
npm run dev
# API runs at http://localhost:5000
```

**Backend .env:**
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/fitquest
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
PORT=5000
CORS_ORIGIN=http://localhost:5173
BCRYPT_ROUNDS=10
NODE_ENV=development
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm run dev
# App runs at http://localhost:5173
```

---

## 🔑 Demo Login

| Field    | Value                |
|----------|----------------------|
| Email    | rohit@example.com    |
| Password | password123          |

---

## 🗄️ Database Schema Overview

### Tables & Relationships

```
users ──< workout_logs >── workouts ──< exercises
  │
  ├──< meals
  ├──< recipes ──< grocery_items
  ├──< xp_logs
  ├──< user_achievements >── achievements
  ├──< friendships (self-join)
  └──── quick_notes
```

### Key Design Decisions
- **Raw SQL** (pg driver) instead of an ORM for full SQL control and transparency
- **Connection pooling** via `pg.Pool` for performance
- **Indexed foreign keys** on all join columns
- **Normalized** to 3NF — no data duplication
- **Many-to-many** via junction tables (`user_achievements`, `friendships`)
- **Audit trail** via `xp_logs` for all XP events

---

## 🔗 API Endpoints

### Authentication
```
POST /api/auth/register    - Register new user
POST /api/auth/login       - Login → returns JWT
GET  /api/auth/me          - Get current user (auth required)
```

### Users
```
GET  /api/users/profile    - Get user profile
PUT  /api/users/profile    - Update profile
GET  /api/users/leaderboard- Global XP leaderboard
GET  /api/users/note       - Get quick note
PUT  /api/users/note       - Save quick note
```

### Workouts
```
GET    /api/workouts        - List workouts
POST   /api/workouts        - Create workout + exercises
GET    /api/workouts/:id    - Get workout with exercises
PUT    /api/workouts/:id    - Update workout
DELETE /api/workouts/:id    - Delete workout
GET    /api/workouts/logs   - Workout history
POST   /api/workouts/logs   - Log completed session → awards XP
DELETE /api/workouts/logs/:id - Delete log
GET    /api/workouts/week   - This week's stats
```

### Meals
```
GET    /api/meals           - Meals for a date (?date=YYYY-MM-DD)
POST   /api/meals           - Log a meal → awards XP
PUT    /api/meals/:id       - Update meal
DELETE /api/meals/:id       - Delete meal
GET    /api/meals/summary   - Daily macro totals
GET    /api/meals/weekly    - 7-day calorie data
```

### Recipes & Grocery
```
GET    /api/recipes                          - List recipes
POST   /api/recipes                          - Create recipe
GET    /api/recipes/:id                      - Get recipe
PUT    /api/recipes/:id                      - Update recipe
DELETE /api/recipes/:id                      - Delete recipe
GET    /api/recipes/grocery/list             - Grocery list
POST   /api/recipes/grocery/list             - Add item
PATCH  /api/recipes/grocery/:id/toggle       - Check/uncheck item
DELETE /api/recipes/grocery/:id              - Remove item
POST   /api/recipes/grocery/from-recipe/:id  - Add recipe to grocery
```

### Gamification
```
GET /api/gamification/stats        - Level, XP, streak
GET /api/gamification/achievements - All achievements (earned + locked)
GET /api/gamification/xp-logs      - XP event history
```

### Analytics
```
GET /api/analytics/dashboard          - Dashboard stats aggregate
GET /api/analytics/workout-history    - 30-day workout frequency
GET /api/analytics/calorie-history    - 7-day calorie trend
GET /api/analytics/xp-history         - 30-day XP earned
GET /api/analytics/workout-categories - Workout type breakdown
```

### Social
```
GET    /api/social/friends              - Friend list
POST   /api/social/friends/request      - Send friend request
GET    /api/social/friends/pending      - Incoming requests
PATCH  /api/social/friends/:id/accept   - Accept request
DELETE /api/social/friends/:id          - Remove friend
```

---

## 🧪 Example curl Requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"test123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"rohit@example.com","password":"password123"}'

# Get dashboard (replace TOKEN)
curl http://localhost:5000/api/analytics/dashboard \
  -H "Authorization: Bearer TOKEN"

# Log a workout
curl -X POST http://localhost:5000/api/workouts/logs \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"workout_id":1,"duration_min":45,"calories_burned":300,"notes":"Great session!"}'

# Log a meal
curl -X POST http://localhost:5000/api/meals \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Protein Shake","meal_type":"snack","calories":180,"protein_g":30}'
```

---

## 🎮 Gamification Logic

- **XP per workout**: configured per workout template (default 50 XP)
- **XP per meal logged**: 10 XP
- **Level formula**: Level N requires N × 200 XP (cumulative)
- **Streak**: incremented each day on login; resets if >1 day gap
- **Achievements**: auto-checked server-side after every XP award
- **XP audit trail**: every XP event recorded in `xp_logs`

---

## 🏗️ Architecture

```
React (Vite)
    │  Axios + JWT interceptors
    ▼
Express REST API  ──→  JWT middleware  ──→  Controllers
    │                                           │
    │                                     PostgreSQL (pg pool)
    │                                     Raw SQL queries
    ▼
Response JSON  ──→  React state  ──→  UI update
```

---

## 🚀 Production Deployment

### Backend (Railway / Render / Heroku)
1. Set `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN`
2. `npm start`

### Frontend (Vercel / Netlify)
1. Set `VITE_API_URL` if not using Vite proxy
2. Update `api.js` baseURL for production API
3. `npm run build` → deploy `dist/`

### Database
- Use Railway PostgreSQL, Supabase, or Neon for managed Postgres
- Run schema.sql then seed.sql on the hosted database
