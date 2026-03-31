// server.js – FitQuest Express API entry point
require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const { errorHandler } = require('./middleware/errorHandler');

// Route modules
const authRoutes         = require('./routes/auth');
const userRoutes         = require('./routes/users');
const workoutRoutes      = require('./routes/workouts');
const mealRoutes         = require('./routes/meals');
const recipeRoutes       = require('./routes/recipes');
const gamificationRoutes = require('./routes/gamification');
const analyticsRoutes    = require('./routes/analytics');
const socialRoutes       = require('./routes/social');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/workouts',      workoutRoutes);
app.use('/api/meals',         mealRoutes);
app.use('/api/recipes',       recipeRoutes);
app.use('/api/gamification',  gamificationRoutes);
app.use('/api/analytics',     analyticsRoutes);
app.use('/api/social',        socialRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler (must be last)
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 FitQuest API running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Database    : ${process.env.DATABASE_URL?.split('@')[1] || 'local'}\n`);
});

module.exports = app;
