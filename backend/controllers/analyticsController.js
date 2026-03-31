// controllers/analyticsController.js
const { query } = require('../database/db');

/** GET /api/analytics/dashboard – aggregate stats for dashboard */
const getDashboardStats = async (req, res, next) => {
  try {
    const uid = req.user.id;

    // User stats
    const userRes = await query(
      'SELECT level, xp, total_xp, streak FROM users WHERE id=$1', [uid]
    );

    // Today's calories
    const calRes = await query(
      `SELECT COALESCE(SUM(calories),0) AS calories
       FROM meals WHERE user_id=$1 AND logged_at=CURRENT_DATE`, [uid]
    );

    // Workouts this week
    const weekRes = await query(
      `SELECT COUNT(*) AS count FROM workout_logs
       WHERE user_id=$1 AND completed_at >= date_trunc('week', NOW())`, [uid]
    );

    // Today's workout
    const todayRes = await query(
      `SELECT wl.*, w.category FROM workout_logs wl
       LEFT JOIN workouts w ON wl.workout_id=w.id
       WHERE wl.user_id=$1 AND wl.completed_at::date=CURRENT_DATE
       ORDER BY wl.completed_at DESC LIMIT 1`, [uid]
    );

    // Weekly warrior challenge (4 workouts / week)
    const weeklyGoal = 4;
    const weeklyCount = parseInt(weekRes.rows[0].count);

    res.json({
      user: userRes.rows[0],
      calories_today: parseInt(calRes.rows[0].calories),
      workouts_this_week: weeklyCount,
      weekly_goal: weeklyGoal,
      today_workout: todayRes.rows[0] || null,
    });
  } catch (err) { next(err); }
};

/** GET /api/analytics/workout-history – 30-day workout frequency */
const getWorkoutHistory = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT completed_at::date AS date, COUNT(*) AS count,
              COALESCE(SUM(calories_burned),0) AS calories,
              COALESCE(SUM(duration_min),0) AS duration
       FROM workout_logs
       WHERE user_id=$1 AND completed_at >= CURRENT_DATE - 29
       GROUP BY completed_at::date
       ORDER BY date`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/analytics/calorie-history – 7-day calorie trend */
const getCalorieHistory = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT logged_at::text AS date,
              COALESCE(SUM(calories),0) AS calories,
              COALESCE(SUM(protein_g),0) AS protein,
              COALESCE(SUM(carbs_g),0)   AS carbs,
              COALESCE(SUM(fat_g),0)     AS fat
       FROM meals
       WHERE user_id=$1 AND logged_at >= CURRENT_DATE - 6
       GROUP BY logged_at
       ORDER BY logged_at`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/analytics/xp-history – XP earned over time */
const getXpHistory = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT created_at::date AS date, SUM(amount) AS xp
       FROM xp_logs
       WHERE user_id=$1 AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY created_at::date
       ORDER BY date`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/analytics/workout-categories – pie chart data */
const getWorkoutCategories = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT COALESCE(w.category,'other') AS category, COUNT(*) AS count
       FROM workout_logs wl
       LEFT JOIN workouts w ON wl.workout_id=w.id
       WHERE wl.user_id=$1
       GROUP BY w.category`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

module.exports = {
  getDashboardStats, getWorkoutHistory, getCalorieHistory,
  getXpHistory, getWorkoutCategories,
};
