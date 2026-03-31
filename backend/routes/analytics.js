// routes/analytics.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getDashboardStats, getWorkoutHistory, getCalorieHistory,
  getXpHistory, getWorkoutCategories,
} = require('../controllers/analyticsController');

router.get('/dashboard',           protect, getDashboardStats);
router.get('/workout-history',     protect, getWorkoutHistory);
router.get('/calorie-history',     protect, getCalorieHistory);
router.get('/xp-history',          protect, getXpHistory);
router.get('/workout-categories',  protect, getWorkoutCategories);

module.exports = router;
