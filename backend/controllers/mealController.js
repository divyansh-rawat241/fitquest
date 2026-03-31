// controllers/mealController.js
const { query } = require('../database/db');
const { awardXP } = require('./gamificationController');

/** GET /api/meals?date=YYYY-MM-DD */
const getMeals = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const result = await query(
      `SELECT * FROM meals WHERE user_id=$1 AND logged_at=$2 ORDER BY created_at`,
      [req.user.id, date]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** POST /api/meals */
const createMeal = async (req, res, next) => {
  try {
    const { name, meal_type, calories, protein_g, carbs_g, fat_g, logged_at } = req.body;
    if (!name) return res.status(400).json({ message: 'Meal name is required' });

    const result = await query(
      `INSERT INTO meals (user_id, name, meal_type, calories, protein_g, carbs_g, fat_g, logged_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, name, meal_type || 'lunch', calories, protein_g, carbs_g, fat_g,
       logged_at || new Date().toISOString().split('T')[0]]
    );

    // Award small XP for logging meal
    await awardXP(req.user.id, 10, 'Logged a meal', 'meal', result.rows[0].id);

    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

/** PUT /api/meals/:id */
const updateMeal = async (req, res, next) => {
  try {
    const { name, meal_type, calories, protein_g, carbs_g, fat_g } = req.body;
    const result = await query(
      `UPDATE meals SET name=$1, meal_type=$2, calories=$3, protein_g=$4, carbs_g=$5, fat_g=$6
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [name, meal_type, calories, protein_g, carbs_g, fat_g, req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Meal not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** DELETE /api/meals/:id */
const deleteMeal = async (req, res, next) => {
  try {
    await query('DELETE FROM meals WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Meal deleted' });
  } catch (err) { next(err); }
};

/** GET /api/meals/summary?date=YYYY-MM-DD – macro totals for a day */
const getDailySummary = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const result = await query(
      `SELECT
         COALESCE(SUM(calories), 0)   AS total_calories,
         COALESCE(SUM(protein_g), 0)  AS total_protein,
         COALESCE(SUM(carbs_g), 0)    AS total_carbs,
         COALESCE(SUM(fat_g), 0)      AS total_fat,
         COUNT(*)                     AS meal_count
       FROM meals WHERE user_id=$1 AND logged_at=$2`,
      [req.user.id, date]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** GET /api/meals/weekly – 7-day calorie data for charts */
const getWeeklyMeals = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT logged_at::text AS date, COALESCE(SUM(calories),0) AS calories
       FROM meals
       WHERE user_id=$1 AND logged_at >= CURRENT_DATE - 6
       GROUP BY logged_at
       ORDER BY logged_at`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

module.exports = { getMeals, createMeal, updateMeal, deleteMeal, getDailySummary, getWeeklyMeals };
