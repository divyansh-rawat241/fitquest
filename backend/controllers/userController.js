// controllers/userController.js
const { query } = require('../database/db');

/** GET /api/users/profile */
const getProfile = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, username, email, level, xp, total_xp, streak,
              last_active, weight_kg, height_cm, goal, avatar_url, created_at
       FROM users WHERE id=$1`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** PUT /api/users/profile */
const updateProfile = async (req, res, next) => {
  try {
    const { username, weight_kg, height_cm, goal, avatar_url } = req.body;
    const result = await query(
      `UPDATE users
       SET username=$1, weight_kg=$2, height_cm=$3, goal=$4, avatar_url=$5, updated_at=NOW()
       WHERE id=$6
       RETURNING id, username, email, level, xp, total_xp, streak, weight_kg, height_cm, goal, avatar_url`,
      [username, weight_kg, height_cm, goal, avatar_url, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** GET /api/users/leaderboard */
const getLeaderboard = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, username, level, total_xp, streak, avatar_url
       FROM users
       ORDER BY total_xp DESC
       LIMIT 20`
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/users/note */
const getNote = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT content FROM quick_notes WHERE user_id=$1`,
      [req.user.id]
    );
    res.json({ content: result.rows[0]?.content || '' });
  } catch (err) { next(err); }
};

/** PUT /api/users/note */
const updateNote = async (req, res, next) => {
  try {
    const { content } = req.body;
    await query(
      `INSERT INTO quick_notes (user_id, content, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id) DO UPDATE SET content=$2, updated_at=NOW()`,
      [req.user.id, content]
    );
    res.json({ content });
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, getLeaderboard, getNote, updateNote };
