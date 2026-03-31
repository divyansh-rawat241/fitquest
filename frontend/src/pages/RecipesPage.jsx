// src/pages/RecipesPage.jsx
import React, { useEffect, useState, useCallback, useRef } from 'react';
import api from '../utils/api';
import { PageHeader, Modal, Empty, Spinner, ErrorBanner } from '../components/ui';
import {
  Plus, Trash2, Clock, Users, ShoppingCart, ChevronDown, ChevronUp,
  Search, Flame, Beef, Wheat, Droplets, ExternalLink, X, SlidersHorizontal
} from 'lucide-react';

const SPOONACULAR_KEY = 'bec7bc9e2633458f857c8f7ac9656f53';
const SPOON_BASE      = 'https://api.spoonacular.com';

/* ─── Spoonacular helpers ─────────────────────────────────────────────────── */
async function spoonSearch(query, cuisine = '', diet = '', type = '', number = 12) {
  const params = new URLSearchParams({
    query, cuisine, diet, type,
    number,
    addRecipeInformation: true,
    addRecipeNutrition: true,
    apiKey: SPOONACULAR_KEY,
  });
  const res  = await fetch(`${SPOON_BASE}/recipes/complexSearch?${params}`);
  const data = await res.json();
  return data.results || [];
}

async function spoonByNutrients(filters, number = 12) {
  const params = new URLSearchParams({ ...filters, number, apiKey: SPOONACULAR_KEY });
  const res  = await fetch(`${SPOON_BASE}/recipes/findByNutrients?${params}`);
  return await res.json();
}

async function spoonRecipeInfo(id) {
  const res  = await fetch(`${SPOON_BASE}/recipes/${id}/information?includeNutrition=true&apiKey=${SPOONACULAR_KEY}`);
  return await res.json();
}

/* ─── Nutrient badge ─────────────────────────────────────────────────────── */
const NutrientBadge = ({ value, label, color }) => (
  <div className={`flex flex-col items-center px-2 py-1.5 rounded-lg ${color}`}>
    <span className="font-bold text-sm leading-tight">{value}</span>
    <span className="text-[10px] font-medium opacity-75 leading-tight">{label}</span>
  </div>
);

/* ─── Spoonacular Recipe Card ─────────────────────────────────────────────── */
function SpoonCard({ recipe, onDetail }) {
  const getNutrient = (name) => {
    const nutrients = recipe.nutrition?.nutrients || [];
    const n = nutrients.find(n => n.name.toLowerCase() === name.toLowerCase());
    return n ? Math.round(n.amount) : recipe[name.toLowerCase()] || '—';
  };

  const cal  = getNutrient('Calories');
  const prot = getNutrient('Protein');
  const carb = getNutrient('Carbohydrates');
  const fat  = getNutrient('Fat');

  return (
    <div className="card flex flex-col overflow-hidden p-0">
      {/* Image */}
      {recipe.image && (
        <div className="relative h-36 overflow-hidden bg-surface-muted flex-shrink-0">
          <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"/>
          {recipe.readyInMinutes && (
            <span className="absolute bottom-2 right-2 text-white text-xs font-semibold flex items-center gap-1 bg-black/40 rounded-full px-2 py-0.5">
              <Clock size={10}/> {recipe.readyInMinutes} min
            </span>
          )}
        </div>
      )}

      <div className="p-3 flex flex-col gap-2 flex-1">
        <div>
          <h3 className="font-semibold text-sm text-ink leading-tight line-clamp-2">{recipe.title}</h3>
          {recipe.servings && (
            <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-1">
              <Users size={10}/> {recipe.servings} servings
            </p>
          )}
        </div>

        {/* Macro row */}
        <div className="flex gap-1">
          <NutrientBadge value={`${cal}`}  label="kcal" color="bg-orange-50 text-orange-600"/>
          <NutrientBadge value={`${prot}g`} label="Prot" color="bg-blue-50 text-blue-600"/>
          <NutrientBadge value={`${carb}g`} label="Carb" color="bg-amber-50 text-amber-600"/>
          <NutrientBadge value={`${fat}g`}  label="Fat"  color="bg-red-50 text-red-600"/>
        </div>

        {/* Diets */}
        {recipe.diets?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.diets.slice(0,3).map(d => (
              <span key={d} className="text-[10px] px-1.5 py-0.5 bg-green-50 text-green-600 rounded-full capitalize font-medium">{d}</span>
            ))}
          </div>
        )}

        <button
          onClick={() => onDetail(recipe)}
          className="mt-auto text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors"
        >
          View Recipe <ExternalLink size={10}/>
        </button>
      </div>
    </div>
  );
}

/* ─── Recipe Detail Modal ─────────────────────────────────────────────────── */
function RecipeDetailModal({ recipe, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!recipe) return;
    spoonRecipeInfo(recipe.id)
      .then(d => setDetail(d))
      .catch(() => setDetail(recipe))
      .finally(() => setLoading(false));
  }, [recipe?.id]);

  if (!recipe) return null;

  const getNutrient = (name) => {
    const nutrients = (detail || recipe).nutrition?.nutrients || [];
    const n = nutrients.find(n => n.name.toLowerCase() === name.toLowerCase());
    return n ? `${Math.round(n.amount)}${n.unit}` : '—';
  };

  return (
    <Modal open={!!recipe} onClose={onClose} title={recipe.title}>
      {loading ? (
        <div className="flex justify-center py-10"><Spinner/></div>
      ) : (
        <div className="space-y-4">
          {(detail?.image || recipe.image) && (
            <img src={detail?.image || recipe.image} alt={recipe.title} className="w-full h-48 object-cover rounded-xl"/>
          )}

          {/* Meta */}
          <div className="flex gap-4 text-sm text-ink-muted flex-wrap">
            {(detail?.readyInMinutes || recipe.readyInMinutes) && (
              <span className="flex items-center gap-1"><Clock size={13}/> {detail?.readyInMinutes || recipe.readyInMinutes} min</span>
            )}
            {(detail?.servings || recipe.servings) && (
              <span className="flex items-center gap-1"><Users size={13}/> {detail?.servings || recipe.servings} servings</span>
            )}
            {detail?.sourceName && (
              <span className="text-ink-muted">Source: {detail.sourceName}</span>
            )}
          </div>

          {/* Macros */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { label:'Calories', key:'Calories', color:'bg-orange-50 text-orange-600' },
              { label:'Protein',  key:'Protein',  color:'bg-blue-50 text-blue-600' },
              { label:'Carbs',    key:'Carbohydrates', color:'bg-amber-50 text-amber-600' },
              { label:'Fat',      key:'Fat',      color:'bg-red-50 text-red-600' },
            ].map(m => (
              <div key={m.key} className={`rounded-xl p-2 text-center ${m.color}`}>
                <p className="font-bold text-sm">{getNutrient(m.key)}</p>
                <p className="text-[10px] font-medium opacity-75">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Diets */}
          {detail?.diets?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {detail.diets.map(d => (
                <span key={d} className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded-full capitalize">{d}</span>
              ))}
            </div>
          )}

          {/* Ingredients */}
          {detail?.extendedIngredients?.length > 0 && (
            <div>
              <h4 className="font-semibold text-ink mb-2">Ingredients</h4>
              <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
                {detail.extendedIngredients.map((ing, i) => (
                  <div key={i} className="text-xs text-ink-muted py-1 border-b border-surface-border flex gap-1">
                    <span className="text-ink font-medium">{ing.measures?.metric?.amount ? Math.round(ing.measures.metric.amount) : ''} {ing.measures?.metric?.unitShort}</span>
                    <span>{ing.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          {detail?.instructions && (
            <div>
              <h4 className="font-semibold text-ink mb-2">Instructions</h4>
              <div
                className="text-sm text-ink-muted leading-relaxed max-h-48 overflow-y-auto [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:mb-1"
                dangerouslySetInnerHTML={{ __html: detail.instructions }}
              />
            </div>
          )}

          {detail?.sourceUrl && (
            <a href={detail.sourceUrl} target="_blank" rel="noopener noreferrer"
               className="flex items-center gap-1 text-sm text-brand-600 hover:underline">
              View Full Recipe <ExternalLink size={12}/>
            </a>
          )}
        </div>
      )}
    </Modal>
  );
}

/* ─── Search by Nutrients Panel ──────────────────────────────────────────── */
function NutrientSearch({ onResults, isLoading, setIsLoading }) {
  const [filters, setFilters] = useState({
    minCalories:'', maxCalories:'', minProtein:'', maxProtein:'',
    minCarbs:'',    maxCarbs:'',    minFat:'',     maxFat:'',
  });

  const handleSearch = async () => {
    const active = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== ''));
    if (!Object.keys(active).length) { alert('Set at least one nutrient filter'); return; }
    setIsLoading(true);
    try {
      const res = await spoonByNutrients(active, 12);
      onResults(Array.isArray(res) ? res : []);
    } catch { alert('Search failed'); }
    finally { setIsLoading(false); }
  };

  const field = (label, key, placeholder) => (
    <div>
      <label className="label text-[11px]">{label}</label>
      <input className="input" type="number" min="0" placeholder={placeholder}
        value={filters[key]} onChange={e => setFilters(f => ({...f,[key]:e.target.value}))}/>
    </div>
  );

  return (
    <div className="card mb-4">
      <h3 className="font-semibold text-ink mb-3 flex items-center gap-2"><SlidersHorizontal size={15}/> Filter by Nutrients</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {field('Min Calories', 'minCalories', '200')}
        {field('Max Calories', 'maxCalories', '800')}
        {field('Min Protein (g)', 'minProtein', '20')}
        {field('Max Protein (g)', 'maxProtein', '60')}
        {field('Min Carbs (g)', 'minCarbs', '10')}
        {field('Max Carbs (g)', 'maxCarbs', '80')}
        {field('Min Fat (g)', 'minFat', '5')}
        {field('Max Fat (g)', 'maxFat', '40')}
      </div>
      <button className="btn-primary w-full" onClick={handleSearch} disabled={isLoading}>
        {isLoading ? <><Spinner/> Searching…</> : <><Search size={14}/> Find Recipes by Nutrients</>}
      </button>
    </div>
  );
}

/* ─── Main RecipesPage ────────────────────────────────────────────────────── */
export default function RecipesPage() {
  const [activeTab,    setActiveTab]    = useState('myrecipes');

  /* My Recipes */
  const [recipes,      setRecipes]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [expanded,     setExpanded]     = useState(null);
  const [saving,       setSaving]       = useState(false);
  const [addingGrocery,setAddingGrocery]= useState(null);
  const [form, setForm] = useState({
    name:'', description:'', instructions:'', prep_min:'', cook_min:'',
    servings:1, calories_per_serving:'', protein_g:'', carbs_g:'', fat_g:'',
    tags:'', is_public:false,
  });

  /* Spoonacular Search */
  const [searchQuery,  setSearchQuery]  = useState('');
  const [cuisine,      setCuisine]      = useState('');
  const [diet,         setDiet]         = useState('');
  const [mealType,     setMealType]     = useState('');
  const [spoonResults, setSpoonResults] = useState([]);
  const [spoonLoading, setSpoonLoading] = useState(false);
  const [spoonError,   setSpoonError]   = useState('');
  const [detailRecipe, setDetailRecipe] = useState(null);
  const [nutriResults, setNutriResults] = useState([]);
  const [nutriLoading, setNutriLoading] = useState(false);
  const [searched,     setSearched]     = useState(false);
  const [nutriSearched,setNutriSearched]= useState(false);

  const searchInputRef = useRef(null);

  const fetchRecipes = useCallback(async () => {
    try {
      const res = await api.get('/recipes');
      setRecipes(res.data);
    } catch (e) { setError(e.response?.data?.message || 'Failed to load'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/recipes', {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
        prep_min: Number(form.prep_min)||null, cook_min: Number(form.cook_min)||null,
        servings: Number(form.servings),
        calories_per_serving: Number(form.calories_per_serving)||null,
        protein_g: Number(form.protein_g)||null, carbs_g: Number(form.carbs_g)||null, fat_g: Number(form.fat_g)||null,
      });
      setShowModal(false); resetForm(); fetchRecipes();
    } catch (e) { alert(e.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this recipe?')) return;
    await api.delete(`/recipes/${id}`);
    setRecipes(r => r.filter(x => x.id !== id));
  };

  const addToGrocery = async (id) => {
    setAddingGrocery(id);
    try { await api.post(`/recipes/grocery/from-recipe/${id}`); alert('Added to grocery list!'); }
    catch { alert('Failed to add to grocery'); }
    finally { setAddingGrocery(null); }
  };

  const resetForm = () => setForm({
    name:'', description:'', instructions:'', prep_min:'', cook_min:'',
    servings:1, calories_per_serving:'', protein_g:'', carbs_g:'', fat_g:'',
    tags:'', is_public:false,
  });

  const handleSpoonSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;
    setSpoonLoading(true); setSpoonError(''); setSearched(true);
    try {
      const results = await spoonSearch(searchQuery, cuisine, diet, mealType);
      setSpoonResults(results);
    } catch { setSpoonError('Search failed. Check your API key or try again.'); }
    finally { setSpoonLoading(false); }
  };

  const handleNutriResults = (results) => {
    setNutriResults(results);
    setNutriSearched(true);
  };

  const CUISINES   = ['','African','American','Asian','British','Caribbean','Chinese','European','French','Greek','Indian','Italian','Japanese','Mediterranean','Mexican','Middle Eastern','Thai','Vietnamese'];
  const DIETS      = ['','Gluten Free','Ketogenic','Vegetarian','Lacto-Vegetarian','Ovo-Vegetarian','Vegan','Pescetarian','Paleo','Primal','Low FODMAP','Whole30'];
  const MEAL_TYPES = ['','main course','side dish','dessert','appetizer','salad','bread','breakfast','soup','beverage','sauce','marinade','fingerfood','snack','drink'];

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Recipes"
        subtitle="Discover recipes or build your personal library"
        action={<button className="btn-primary" onClick={() => { setActiveTab('myrecipes'); setShowModal(true); }}><Plus size={16}/>New Recipe</button>}
      />

      {/* ── Tabs ── */}
      <div className="flex gap-1 mb-5 p-1 bg-surface-muted rounded-xl">
        {[
          { key:'myrecipes',   label:'📖 My Recipes' },
          { key:'search',      label:'🔍 Recipe Search' },
          { key:'nutrients',   label:'⚡ By Nutrients' },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex-1 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab===t.key ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}>{t.label}</button>
        ))}
      </div>

      {/* ══════════════════════════════════════════
          MY RECIPES TAB
      ══════════════════════════════════════════ */}
      {activeTab === 'myrecipes' && (
        <>
          {error && <ErrorBanner message={error} onRetry={fetchRecipes}/>}
          {loading ? (
            <div className="flex justify-center py-20"><Spinner/></div>
          ) : recipes.length === 0 ? (
            <Empty icon="🍳" title="No recipes yet" subtitle="Create your first recipe or search Spoonacular"
              action={<button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={16}/>Create Recipe</button>}/>
          ) : (
            <div className="space-y-3">
              {recipes.map(r => (
                <div key={r.id} className="card">
                  <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(expanded===r.id?null:r.id)}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="font-semibold text-ink">{r.name}</h3>
                        {r.is_public && <span className="badge badge-green">Public</span>}
                        {r.tags?.map(tag => <span key={tag} className="badge badge-brand text-[10px]">{tag}</span>)}
                      </div>
                      <div className="flex gap-3 text-xs text-ink-muted">
                        {r.prep_min  && <span className="flex items-center gap-1"><Clock size={11}/>Prep {r.prep_min}m</span>}
                        {r.cook_min  && <span><Clock size={11} className="inline mr-0.5"/>Cook {r.cook_min}m</span>}
                        {r.servings  && <span className="flex items-center gap-1"><Users size={11}/>{r.servings} servings</span>}
                        {r.calories_per_serving && <span>{r.calories_per_serving} kcal/serving</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button title="Add to grocery" onClick={e => { e.stopPropagation(); addToGrocery(r.id); }}
                        className="p-1.5 text-ink-subtle hover:text-brand-600 transition-colors" disabled={addingGrocery===r.id}>
                        <ShoppingCart size={15}/>
                      </button>
                      <button onClick={e => { e.stopPropagation(); handleDelete(r.id); }} className="p-1.5 text-ink-subtle hover:text-danger transition-colors">
                        <Trash2 size={15}/>
                      </button>
                      {expanded===r.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                    </div>
                  </div>
                  {expanded===r.id && (
                    <div className="mt-4 pt-4 border-t border-surface-border space-y-3 text-sm">
                      {r.description && <p className="text-ink-muted">{r.description}</p>}
                      {r.instructions && (
                        <div>
                          <p className="font-semibold text-ink mb-1">Instructions</p>
                          <p className="text-ink-muted whitespace-pre-line leading-relaxed">{r.instructions}</p>
                        </div>
                      )}
                      {(r.protein_g||r.carbs_g||r.fat_g) && (
                        <div className="grid grid-cols-3 gap-2 pt-2">
                          {r.protein_g && <div className="bg-blue-50 rounded-lg p-2 text-center"><p className="font-bold text-blue-600">{r.protein_g}g</p><p className="text-xs text-blue-500">Protein</p></div>}
                          {r.carbs_g   && <div className="bg-amber-50 rounded-lg p-2 text-center"><p className="font-bold text-amber-600">{r.carbs_g}g</p><p className="text-xs text-amber-500">Carbs</p></div>}
                          {r.fat_g     && <div className="bg-red-50 rounded-lg p-2 text-center"><p className="font-bold text-red-600">{r.fat_g}g</p><p className="text-xs text-red-500">Fat</p></div>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════
          RECIPE SEARCH TAB (Spoonacular)
      ══════════════════════════════════════════ */}
      {activeTab === 'search' && (
        <div>
          {/* Search Card */}
          <div className="card mb-5">
            <form onSubmit={handleSpoonSearch} className="space-y-3">
              {/* Main search */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"/>
                  <input
                    ref={searchInputRef}
                    className="input pl-9"
                    placeholder="Search recipes… e.g. chicken pasta, vegan burger"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary flex-shrink-0" disabled={spoonLoading || !searchQuery.trim()}>
                  {spoonLoading ? <Spinner/> : <Search size={15}/>}
                  <span className="hidden sm:inline">{spoonLoading ? 'Searching…' : 'Search'}</span>
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label text-[11px]">Cuisine</label>
                  <select className="input text-sm" value={cuisine} onChange={e => setCuisine(e.target.value)}>
                    {CUISINES.map(c => <option key={c} value={c}>{c||'Any Cuisine'}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-[11px]">Diet</label>
                  <select className="input text-sm" value={diet} onChange={e => setDiet(e.target.value)}>
                    {DIETS.map(d => <option key={d} value={d}>{d||'Any Diet'}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-[11px]">Meal Type</label>
                  <select className="input text-sm" value={mealType} onChange={e => setMealType(e.target.value)}>
                    {MEAL_TYPES.map(m => <option key={m} value={m}>{m||'Any Type'}</option>)}
                  </select>
                </div>
              </div>
            </form>
          </div>

          {spoonError && <ErrorBanner message={spoonError}/>}

          {spoonLoading ? (
            <div className="flex justify-center py-20"><Spinner/></div>
          ) : searched && spoonResults.length === 0 ? (
            <Empty icon="🔍" title="No recipes found" subtitle="Try different keywords, cuisine or diet filters"/>
          ) : spoonResults.length > 0 ? (
            <>
              <p className="text-xs text-ink-muted mb-3">{spoonResults.length} recipes found</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {spoonResults.map(r => (
                  <SpoonCard key={r.id} recipe={r} onDetail={setDetailRecipe}/>
                ))}
              </div>
            </>
          ) : (
            <Empty icon="🍽️" title="Search Millions of Recipes" subtitle="Enter a dish name, ingredient, or cuisine above to discover recipes powered by Spoonacular"/>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════
          BY NUTRIENTS TAB (Spoonacular)
      ══════════════════════════════════════════ */}
      {activeTab === 'nutrients' && (
        <div>
          <NutrientSearch onResults={handleNutriResults} isLoading={nutriLoading} setIsLoading={setNutriLoading}/>

          {nutriLoading ? (
            <div className="flex justify-center py-20"><Spinner/></div>
          ) : nutriSearched && nutriResults.length === 0 ? (
            <Empty icon="⚡" title="No results" subtitle="Try widening your nutrient ranges"/>
          ) : nutriResults.length > 0 ? (
            <>
              <p className="text-xs text-ink-muted mb-3">{nutriResults.length} recipes found matching your nutrient goals</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {nutriResults.map(r => (
                  <div key={r.id} className="card flex flex-col gap-2 p-3">
                    {r.image && <img src={r.image} alt={r.title} className="w-full h-28 object-cover rounded-lg"/>}
                    <h3 className="font-semibold text-sm text-ink leading-tight line-clamp-2">{r.title}</h3>
                    <div className="flex gap-1 flex-wrap">
                      <NutrientBadge value={`${r.calories}`} label="kcal" color="bg-orange-50 text-orange-600"/>
                      <NutrientBadge value={r.protein}       label="Prot"  color="bg-blue-50 text-blue-600"/>
                      <NutrientBadge value={r.carbs}         label="Carb"  color="bg-amber-50 text-amber-600"/>
                      <NutrientBadge value={r.fat}           label="Fat"   color="bg-red-50 text-red-600"/>
                    </div>
                    <button onClick={() => setDetailRecipe(r)}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                      View Recipe <ExternalLink size={10}/>
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            !nutriSearched && (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">⚡</div>
                <p className="font-semibold text-ink mb-1">Find Recipes by Nutrition</p>
                <p className="text-sm text-ink-muted">Set your desired calorie, protein, carb and fat ranges above to find recipes that match your fitness goals</p>
              </div>
            )
          )}
        </div>
      )}

      {/* ── Recipe Detail Modal ── */}
      <RecipeDetailModal recipe={detailRecipe} onClose={() => setDetailRecipe(null)}/>

      {/* ── Create My Recipe Modal ── */}
      <Modal open={showModal} onClose={() => { setShowModal(false); resetForm(); }} title="Create Recipe">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="label">Recipe Name *</label><input className="input" required value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></div>
          <div><label className="label">Instructions</label><textarea className="input" rows={4} value={form.instructions} onChange={e => setForm({...form,instructions:e.target.value})} placeholder="Step-by-step instructions…"/></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Prep (min)</label><input className="input" type="number" value={form.prep_min} onChange={e => setForm({...form,prep_min:e.target.value})}/></div>
            <div><label className="label">Cook (min)</label><input className="input" type="number" value={form.cook_min} onChange={e => setForm({...form,cook_min:e.target.value})}/></div>
            <div><label className="label">Servings</label><input className="input" type="number" value={form.servings} onChange={e => setForm({...form,servings:e.target.value})}/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Cal/serving</label><input className="input" type="number" value={form.calories_per_serving} onChange={e => setForm({...form,calories_per_serving:e.target.value})}/></div>
            <div><label className="label">Protein (g)</label><input className="input" type="number" value={form.protein_g} onChange={e => setForm({...form,protein_g:e.target.value})}/></div>
            <div><label className="label">Carbs (g)</label><input className="input" type="number" value={form.carbs_g} onChange={e => setForm({...form,carbs_g:e.target.value})}/></div>
            <div><label className="label">Fat (g)</label><input className="input" type="number" value={form.fat_g} onChange={e => setForm({...form,fat_g:e.target.value})}/></div>
          </div>
          <div><label className="label">Tags (comma-separated)</label><input className="input" value={form.tags} onChange={e => setForm({...form,tags:e.target.value})} placeholder="high-protein, meal-prep"/></div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="pub2" checked={form.is_public} onChange={e => setForm({...form,is_public:e.target.checked})}/>
            <label htmlFor="pub2" className="text-sm text-ink-muted">Make public</label>
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button type="button" className="btn-ghost" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving?'Saving…':'Create Recipe'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
