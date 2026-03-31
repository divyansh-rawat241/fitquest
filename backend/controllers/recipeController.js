// controllers/recipeController.js
const { query } = require('../database/db');

/** GET /api/recipes */
const getRecipes = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT * FROM recipes WHERE user_id=$1 OR is_public=TRUE ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** GET /api/recipes/:id */
const getRecipe = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM recipes WHERE id=$1 AND (user_id=$2 OR is_public=TRUE)',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Recipe not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** POST /api/recipes */
const createRecipe = async (req, res, next) => {
  try {
    const { name, description, instructions, prep_min, cook_min, servings,
            calories_per_serving, protein_g, carbs_g, fat_g, tags, is_public } = req.body;
    if (!name) return res.status(400).json({ message: 'Recipe name is required' });

    const result = await query(
      `INSERT INTO recipes (user_id, name, description, instructions, prep_min, cook_min,
         servings, calories_per_serving, protein_g, carbs_g, fat_g, tags, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [req.user.id, name, description, instructions, prep_min, cook_min,
       servings || 1, calories_per_serving, protein_g, carbs_g, fat_g,
       tags || [], is_public || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

/** PUT /api/recipes/:id */
const updateRecipe = async (req, res, next) => {
  try {
    const { name, description, instructions, prep_min, cook_min, servings,
            calories_per_serving, protein_g, carbs_g, fat_g, tags, is_public } = req.body;
    const result = await query(
      `UPDATE recipes SET name=$1, description=$2, instructions=$3, prep_min=$4, cook_min=$5,
         servings=$6, calories_per_serving=$7, protein_g=$8, carbs_g=$9, fat_g=$10, tags=$11, is_public=$12
       WHERE id=$13 AND user_id=$14 RETURNING *`,
      [name, description, instructions, prep_min, cook_min, servings,
       calories_per_serving, protein_g, carbs_g, fat_g, tags, is_public,
       req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Recipe not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** DELETE /api/recipes/:id */
const deleteRecipe = async (req, res, next) => {
  try {
    await query('DELETE FROM recipes WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Recipe deleted' });
  } catch (err) { next(err); }
};

// ─── Grocery ──────────────────────────────────────────────────────────────────

/** GET /api/grocery */
const getGrocery = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT gi.*, r.name AS recipe_name
       FROM grocery_items gi
       LEFT JOIN recipes r ON gi.recipe_id=r.id
       WHERE gi.user_id=$1
       ORDER BY gi.category, gi.is_checked, gi.name`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

/** POST /api/grocery */
const addGroceryItem = async (req, res, next) => {
  try {
    const { recipe_id, name, quantity, unit, category } = req.body;
    if (!name) return res.status(400).json({ message: 'Item name required' });
    const result = await query(
      `INSERT INTO grocery_items (user_id, recipe_id, name, quantity, unit, category)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.id, recipe_id, name, quantity, unit, category || 'other']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

/** PATCH /api/grocery/:id/toggle */
const toggleGrocery = async (req, res, next) => {
  try {
    const result = await query(
      `UPDATE grocery_items SET is_checked=NOT is_checked
       WHERE id=$1 AND user_id=$2 RETURNING *`,
      [req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

/** DELETE /api/grocery/:id */
const deleteGroceryItem = async (req, res, next) => {
  try {
    await query('DELETE FROM grocery_items WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) { next(err); }
};

/** POST /api/grocery/from-recipe/:recipeId – add all ingredients from a recipe */
const addFromRecipe = async (req, res, next) => {
  try {
    const recipe = await query(
      'SELECT * FROM recipes WHERE id=$1 AND (user_id=$2 OR is_public=TRUE)',
      [req.params.recipeId, req.user.id]
    );
    if (!recipe.rows[0]) return res.status(404).json({ message: 'Recipe not found' });

    // You could store recipe ingredients separately; for now we add a placeholder per serving
    const item = await query(
      `INSERT INTO grocery_items (user_id, recipe_id, name, quantity, unit, category)
       VALUES ($1,$2,$3,$4,$5,'other') RETURNING *`,
      [req.user.id, req.params.recipeId, `Ingredients for ${recipe.rows[0].name}`,
       recipe.rows[0].servings, 'servings']
    );
    res.status(201).json(item.rows[0]);
  } catch (err) { next(err); }
};

module.exports = {
  getRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe,
  getGrocery, addGroceryItem, toggleGrocery, deleteGroceryItem, addFromRecipe,
};
