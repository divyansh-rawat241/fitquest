// routes/workouts.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getWorkouts, getWorkout, createWorkout, updateWorkout, deleteWorkout,
  getLogs, createLog, deleteLog, getWeekStats,
} = require('../controllers/workoutController');

router.get('/',          protect, getWorkouts);
router.post('/',         protect, createWorkout);
router.get('/logs',      protect, getLogs);
router.post('/logs',     protect, createLog);
router.get('/week',      protect, getWeekStats);
router.get('/:id',       protect, getWorkout);
router.put('/:id',       protect, updateWorkout);
router.delete('/:id',    protect, deleteWorkout);
router.delete('/logs/:id', protect, deleteLog);

module.exports = router;
