// routes/users.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getProfile, updateProfile, getLeaderboard, getNote, updateNote } = require('../controllers/userController');

router.get('/profile',       protect, getProfile);
router.put('/profile',       protect, updateProfile);
router.get('/leaderboard',   protect, getLeaderboard);
router.get('/note',          protect, getNote);
router.put('/note',          protect, updateNote);

module.exports = router;
