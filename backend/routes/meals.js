// routes/meals.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getMeals, createMeal, updateMeal, deleteMeal, getDailySummary, getWeeklyMeals,
} = require('../controllers/mealController');

router.get('/',          protect, getMeals);
router.post('/',         protect, createMeal);
router.get('/summary',   protect, getDailySummary);
router.get('/weekly',    protect, getWeeklyMeals);
router.put('/:id',       protect, updateMeal);
router.delete('/:id',    protect, deleteMeal);

module.exports = router;
