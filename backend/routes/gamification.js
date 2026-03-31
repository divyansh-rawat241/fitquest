// routes/gamification.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getStats, getAchievements, getXpLogs } = require('../controllers/gamificationController');

router.get('/stats',        protect, getStats);
router.get('/achievements', protect, getAchievements);
router.get('/xp-logs',      protect, getXpLogs);

module.exports = router;
