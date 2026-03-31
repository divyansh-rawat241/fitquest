// controllers/gamificationController.js
const { query } = require('../database/db');

// XP required to reach each level (cumulative)
const XP_PER_LEVEL = 200; // each level needs level*200 XP
const calcLevel = (totalXP) => {
  let level = 1;
  let required = 0;
  while (required + level * XP_PER_LEVEL <= totalXP) {
    required += level * XP_PER_LEVEL;
    level++;
  }
  return { level, xpIntoLevel: totalXP - required, xpForNextLevel: level * XP_PER_LEVEL };
};

/**
 * Award XP to a user, update level, check achievements.
 * Called internally by other controllers.
 */
const awardXP = async (userId, amount, reason, refType = null, refId = null) => {
  // Log the XP event
  await query(
    `INSERT INTO xp_logs (user_id, amount, reason, ref_type, ref_id)
     VALUES ($1,$2,$3,$4,$5)`,
    [userId, amount, reason, refType, refId]
  );

  // Add to user's totals and recalculate level
  const userRes = await query('SELECT total_xp FROM users WHERE id=$1', [userId]);
  const newTotalXP = (userRes.rows[0]?.total_xp || 0) + amount;
  const { level, xpIntoLevel } = calcLevel(newTotalXP);

  await query(
    'UPDATE users SET total_xp=$1, xp=$2, level=$3, updated_at=NOW() WHERE id=$4',
    [newTotalXP, xpIntoLevel, level, userId]
  );

  // Check achievements
  await checkAchievements(userId);
};

/** Check and award any newly earned achievements */
const checkAchievements = async (userId) => {
  const userRes = await query(
    'SELECT level, streak, total_xp FROM users WHERE id=$1', [userId]
  );
  const user = userRes.rows[0];
  if (!user) return;

  const workoutsTotal = await query(
    'SELECT COUNT(*) AS count FROM workout_logs WHERE user_id=$1', [userId]
  );
  const totalWorkouts = parseInt(workoutsTotal.rows[0]?.count || 0);

  const caloriesRes = await query(
    'SELECT COALESCE(SUM(calories_burned),0) AS total FROM workout_logs WHERE user_id=$1', [userId]
  );
  const totalCalories = parseInt(caloriesRes.rows[0]?.total || 0);

  const achievementsRes = await query('SELECT * FROM achievements');
  const earnedRes = await query(
    'SELECT achievement_id FROM user_achievements WHERE user_id=$1', [userId]
  );
  const earnedIds = new Set(earnedRes.rows.map(r => r.achievement_id));

  for (const ach of achievementsRes.rows) {
    if (earnedIds.has(ach.id)) continue; // already earned

    let earned = false;
    switch (ach.condition_type) {
      case 'workouts_total':   earned = totalWorkouts  >= ach.condition_value; break;
      case 'streak':           earned = user.streak    >= ach.condition_value; break;
      case 'level':            earned = user.level     >= ach.condition_value; break;
      case 'calories_burned':  earned = totalCalories  >= ach.condition_value; break;
    }

    if (earned) {
      await query(
        'INSERT INTO user_achievements (user_id, achievement_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
        [userId, ach.id]
      );
      // Award achievement XP (without recursing into checkAchievements again)
      await query(
        `UPDATE users SET total_xp=total_xp+$1, xp=xp+$1, updated_at=NOW() WHERE id=$2`,
        [ach.xp_reward, userId]
      );
      await query(
        `INSERT INTO xp_logs (user_id, amount, reason, ref_type, ref_id) VALUES ($1,$2,$3,'achievement',$4)`,
        [userId, ach.xp_reward, `Achievement: ${ach.name}`, ach.id]
      );
    }
  }
};

/** GET /api/gamification/stats */
const getStats = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT level, xp, total_xp, streak FROM users WHERE id=$1`, [req.user.id]
    );
    const user = result.rows[0];
    const { xpForNextLevel } = calcLevel(user.total_xp);
    res.json({ ...user, xpForNextLevel });
  } catch (err) { next(err); }
};

/** GET /api/gamification/achievements */
const getAchievements = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT a.*, ua.earned_at
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id=ua.achievement_id AND ua.user_id=$1
       ORDER BY ua.earned_at DESC NULLS LAST, a.id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/gamification/xp-logs */
const getXpLogs = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT * FROM xp_logs WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

module.exports = { awardXP, getStats, getAchievements, getXpLogs, calcLevel };
