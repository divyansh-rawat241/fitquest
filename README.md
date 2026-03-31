# FitQuest – Gamified Fitness Tracker & Diet Planner

A full-stack, production-ready web application with:
- **React + Vite** frontend (Tailwind CSS, React Router, Axios, Recharts)
- **Node.js + Express** REST API backend
- **PostgreSQL** relational database with full ORM-free raw SQL

---

## Project Structure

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

## Demo Login

| Field    | Value                |
|----------|----------------------|
| Email    | rohit@example.com    |
| Password | password123          |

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
## Gamification Logic

- **XP per workout**: configured per workout template (default 50 XP)
- **XP per meal logged**: 10 XP
- **Level formula**: Level N requires N × 200 XP (cumulative)
- **Streak**: incremented each day on login; resets if >1 day gap
- **Achievements**: auto-checked server-side after every XP award
- **XP audit trail**: every XP event recorded in `xp_logs`

---


