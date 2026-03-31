// routes/recipes.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe,
  getGrocery, addGroceryItem, toggleGrocery, deleteGroceryItem, addFromRecipe,
} = require('../controllers/recipeController');

// Recipe routes
router.get('/',               protect, getRecipes);
router.post('/',              protect, createRecipe);
router.get('/:id',            protect, getRecipe);
router.put('/:id',            protect, updateRecipe);
router.delete('/:id',         protect, deleteRecipe);

// Grocery routes
router.get('/grocery/list',                protect, getGrocery);
router.post('/grocery/list',               protect, addGroceryItem);
router.patch('/grocery/:id/toggle',        protect, toggleGrocery);
router.delete('/grocery/:id',              protect, deleteGroceryItem);
router.post('/grocery/from-recipe/:recipeId', protect, addFromRecipe);

module.exports = router;
