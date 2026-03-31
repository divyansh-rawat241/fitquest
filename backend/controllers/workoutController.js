// controllers/workoutController.js
const { query } = require('../database/db');
const { awardXP } = require('./gamificationController');

/** GET /api/workouts – list user's workouts */
const getWorkouts = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT w.*, 
        (SELECT COUNT(*) FROM exercises WHERE workout_id=w.id) AS exercise_count
       FROM workouts w
       WHERE w.user_id=$1
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/workouts/:id */
const getWorkout = async (req, res, next) => {
  try {
    const wResult = await query(
      'SELECT * FROM workouts WHERE id=$1 AND user_id=$2',
      [req.params.id, req.user.id]
    );
    if (!wResult.rows[0]) return res.status(404).json({ message: 'Workout not found' });

    const eResult = await query(
      'SELECT * FROM exercises WHERE workout_id=$1 ORDER BY order_index',
      [req.params.id]
    );
    res.json({ ...wResult.rows[0], exercises: eResult.rows });
  } catch (err) { next(err); }
};

/** POST /api/workouts */
const createWorkout = async (req, res, next) => {
  try {
    const { name, description, category, duration_min, xp_reward, is_public, exercises } = req.body;
    if (!name) return res.status(400).json({ message: 'Workout name is required' });

    const wResult = await query(
      `INSERT INTO workouts (user_id, name, description, category, duration_min, xp_reward, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user.id, name, description, category || 'strength',
       duration_min, xp_reward || 50, is_public || false]
    );
    const workout = wResult.rows[0];

    if (exercises && exercises.length > 0) {
      for (let i = 0; i < exercises.length; i++) {
        const ex = exercises[i];
        await query(
          `INSERT INTO exercises (workout_id, name, sets, reps, weight_kg, duration_sec, notes, order_index)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [workout.id, ex.name, ex.sets, ex.reps, ex.weight_kg, ex.duration_sec, ex.notes, i]
        );
      }
    }
    res.status(201).json(workout);
  } catch (err) { next(err); }
};

/** PUT /api/workouts/:id */
const updateWorkout = async (req, res, next) => {
  try {
    const { name, description, category, duration_min, xp_reward, is_public } = req.body;
    const result = await query(
      `UPDATE workouts SET name=$1, description=$2, category=$3,
        duration_min=$4, xp_reward=$5, is_public=$6
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [name, description, category, duration_min, xp_reward, is_public, req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Workout not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** DELETE /api/workouts/:id */
const deleteWorkout = async (req, res, next) => {
  try {
    await query('DELETE FROM workouts WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Workout deleted' });
  } catch (err) { next(err); }
};

/** GET /api/workouts/logs – workout history */
const getLogs = async (req, res, next) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await query(
      `SELECT wl.*, w.category
       FROM workout_logs wl
       LEFT JOIN workouts w ON wl.workout_id = w.id
       WHERE wl.user_id=$1
       ORDER BY wl.completed_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** POST /api/workouts/logs – log a completed workout */
const createLog = async (req, res, next) => {
  try {
    const { workout_id, name, duration_min, calories_burned, notes } = req.body;

    // Determine XP reward
    let xpEarned = 50;
    if (workout_id) {
      const w = await query('SELECT xp_reward FROM workouts WHERE id=$1', [workout_id]);
      if (w.rows[0]) xpEarned = w.rows[0].xp_reward;
    }

    const result = await query(
      `INSERT INTO workout_logs (user_id, workout_id, name, duration_min, calories_burned, xp_earned, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user.id, workout_id, name, duration_min, calories_burned, xpEarned, notes]
    );
    const log = result.rows[0];

    // Award XP to user
    await awardXP(req.user.id, xpEarned, 'Completed workout', 'workout_log', log.id);

    res.status(201).json(log);
  } catch (err) { next(err); }
};

/** DELETE /api/workouts/logs/:id */
const deleteLog = async (req, res, next) => {
  try {
    await query('DELETE FROM workout_logs WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Log deleted' });
  } catch (err) { next(err); }
};

/** GET /api/workouts/week – workouts this week for dashboard */
const getWeekStats = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT COUNT(*) AS count, COALESCE(SUM(calories_burned),0) AS total_calories
       FROM workout_logs
       WHERE user_id=$1
         AND completed_at >= date_trunc('week', NOW())`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

module.exports = {
  getWorkouts, getWorkout, createWorkout, updateWorkout, deleteWorkout,
  getLogs, createLog, deleteLog, getWeekStats,
};
