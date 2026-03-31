// controllers/socialController.js
const { query } = require('../database/db');

/** GET /api/social/friends */
const getFriends = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.username, u.level, u.total_xp, u.streak, u.avatar_url,
              f.status, f.created_at AS friendship_date
       FROM friendships f
       JOIN users u ON (
         CASE WHEN f.requester_id=$1 THEN f.addressee_id ELSE f.requester_id END = u.id
       )
       WHERE (f.requester_id=$1 OR f.addressee_id=$1) AND f.status='accepted'
       ORDER BY u.total_xp DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** POST /api/social/friends/request */
const sendFriendRequest = async (req, res, next) => {
  try {
    const { target_email } = req.body;
    const targetRes = await query('SELECT id FROM users WHERE email=$1', [target_email]);
    if (!targetRes.rows[0]) return res.status(404).json({ message: 'User not found' });
    const targetId = targetRes.rows[0].id;

    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'Cannot friend yourself' });
    }

    await query(
      `INSERT INTO friendships (requester_id, addressee_id) VALUES ($1,$2)
       ON CONFLICT DO NOTHING`,
      [req.user.id, targetId]
    );
    res.json({ message: 'Friend request sent' });
  } catch (err) { next(err); }
};

/** PATCH /api/social/friends/:id/accept */
const acceptFriend = async (req, res, next) => {
  try {
    await query(
      `UPDATE friendships SET status='accepted'
       WHERE id=$1 AND addressee_id=$2`,
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Friend request accepted' });
  } catch (err) { next(err); }
};

/** DELETE /api/social/friends/:id */
const removeFriend = async (req, res, next) => {
  try {
    await query(
      `DELETE FROM friendships
       WHERE id=$1 AND (requester_id=$2 OR addressee_id=$2)`,
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Friend removed' });
  } catch (err) { next(err); }
};

/** GET /api/social/pending – pending requests */
const getPending = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT f.id, u.username, u.avatar_url, f.created_at
       FROM friendships f
       JOIN users u ON f.requester_id=u.id
       WHERE f.addressee_id=$1 AND f.status='pending'`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

module.exports = { getFriends, sendFriendRequest, acceptFriend, removeFriend, getPending };
