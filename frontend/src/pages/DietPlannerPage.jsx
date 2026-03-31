// src/pages/DietPlannerPage.jsx
import React, { useEffect, useState, useCallback, useRef } from 'react';
import api from '../utils/api';
import { PageHeader, Modal, Empty, Spinner, ErrorBanner } from '../components/ui';
import { Plus, Trash2, Search, X, Zap } from 'lucide-react';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const NINJA_KEY  = 't1psJz44uhg0YJTcCuDxqUFYtLJwRigmFM9KFUt1';
const NINJA_URL  = 'https://api.api-ninjas.com/v1/nutritionitem';
const today      = () => new Date().toISOString().split('T')[0];

// ── Macro pill ──────────────────────────────────────────────────────────────
const PILL_STYLES = {
  blue:  'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-700',
  red:   'bg-red-50 text-red-700',
  green: 'bg-emerald-50 text-emerald-700',
};
function MacroPill({ label, val, color }) {
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${PILL_STYLES[color]}`}>
      {label}: {parseFloat(val).toFixed(1)}g
    </span>
  );
}

// ── Nutrition search widget ─────────────────────────────────────────────────
function NutritionSearch({ onSelect }) {
  const [query,    setQuery]    = useState('');
  const [qty,      setQty]      = useState('100g');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const [error,    setError]    = useState('');

  const search = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResults([]);
    try {
      const params = new URLSearchParams({ query: query.trim(), quantity: qty });
      const res = await fetch(`${NINJA_URL}?${params}`, {
        headers: { 'X-Api-Key': NINJA_KEY },
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : [data];
      setResults(arr);
      setSearched(true);
    } catch (err) {
      setError('Could not fetch nutrition data. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (item) => {
    onSelect({
      name:      item.name.charAt(0).toUpperCase() + item.name.slice(1),
      calories:  String(Math.round(item.calories)),
      protein_g: String(item.protein_g),
      carbs_g:   String(item.carbohydrates_total_g),
      fat_g:     String(item.fat_total_g),
    });
    setQuery('');
    setResults([]);
    setSearched(false);
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    setError('');
  };

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Search size={15} className="text-brand-600" />
        <p className="text-sm font-semibold text-blue-800">Search Nutrition Data</p>
        <span className="ml-auto text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">
          API Ninjas
        </span>
      </div>

      {/* Search form */}
      <form onSubmit={search} className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[160px]">
          <input
            className="input pr-8"
            placeholder="chicken breast, oatmeal, banana…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              onClick={clear}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <input
          className="input w-24"
          value={qty}
          onChange={e => setQty(e.target.value)}
          placeholder="100g"
          title="Quantity – e.g. 100g, 1 cup, 2 lbs"
        />

        <button
          type="submit"
          className="btn-primary text-sm"
          disabled={loading || !query.trim()}
        >
          {loading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Searching…
            </>
          ) : (
            <><Search size={14} /> Search</>
          )}
        </button>
      </form>

      <p className="text-[11px] text-blue-500 mt-1.5">
        Enter a food name and optional quantity · click a result to auto-fill the log form
      </p>

      {/* Error */}
      {error && (
        <div className="mt-3 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2 border border-red-100">
          ⚠️ {error}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-3 space-y-2">
          {results.map((item, i) => (
            <button
              key={i}
              onClick={() => handleSelect(item)}
              className="w-full text-left bg-white rounded-xl border border-blue-100
                         hover:border-brand-400 hover:shadow-card transition-all p-3 group"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="font-semibold text-ink text-sm capitalize group-hover:text-brand-600 transition-colors">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-ink-subtle">Serving: {item.serving_size_g}g</p>
                </div>
                <span className="text-sm font-bold text-brand-600 bg-blue-50 px-2.5 py-1 rounded-lg flex-shrink-0">
                  {Math.round(item.calories)} kcal
                </span>
              </div>

              {/* Macro pills */}
              <div className="flex gap-1.5 flex-wrap mb-1.5">
                <MacroPill label="Protein" val={item.protein_g}             color="blue"  />
                <MacroPill label="Carbs"   val={item.carbohydrates_total_g} color="amber" />
                <MacroPill label="Fat"     val={item.fat_total_g}           color="red"   />
                {item.fiber_g > 0 && (
                  <MacroPill label="Fiber" val={item.fiber_g} color="green" />
                )}
              </div>

              {/* Micro-nutrients */}
              <div className="flex gap-3 text-[10px] text-ink-subtle flex-wrap">
                {item.sodium_mg      > 0 && <span>Sodium {item.sodium_mg}mg</span>}
                {item.potassium_mg   > 0 && <span>Potassium {item.potassium_mg}mg</span>}
                {item.cholesterol_mg > 0 && <span>Cholesterol {item.cholesterol_mg}mg</span>}
                {item.sugar_g        > 0 && <span>Sugar {item.sugar_g}g</span>}
              </div>

              <p className="text-[10px] text-brand-500 mt-2 font-medium group-hover:text-brand-700">
                ↗ Click to add this meal
              </p>
            </button>
          ))}
        </div>
      )}

      {/* No results */}
      {searched && results.length === 0 && !loading && !error && (
        <p className="mt-3 text-sm text-ink-muted text-center py-2">
          No results found for "{query}". Try a different food name.
        </p>
      )}
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────
export default function DietPlannerPage() {
  const [date,      setDate]      = useState(today());
  const [meals,     setMeals]     = useState([]);
  const [summary,   setSummary]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [autoFilled,setAutoFilled]= useState(false);

  const [form, setForm] = useState({
    name: '', meal_type: 'breakfast',
    calories: '', protein_g: '', carbs_g: '', fat_g: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([
        api.get(`/meals?date=${date}`),
        api.get(`/meals/summary?date=${date}`),
      ]);
      setMeals(mRes.data);
      setSummary(sRes.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load meals');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Called when user clicks a search result
  const handleNutritionSelect = (nutritionData) => {
    setForm(f => ({ ...f, ...nutritionData }));
    setAutoFilled(true);
    setShowModal(true);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/meals', { ...form, logged_at: date });
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (e) {
      alert(e.response?.data?.message || 'Error saving meal');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/meals/${id}`);
    setMeals(m => m.filter(x => x.id !== id));
    fetchData();
  };

  const resetForm = () => {
    setForm({ name: '', meal_type: 'breakfast', calories: '', protein_g: '', carbs_g: '', fat_g: '' });
    setAutoFilled(false);
  };

  const grouped = MEAL_TYPES.reduce((acc, t) => {
    acc[t] = meals.filter(m => m.meal_type === t);
    return acc;
  }, {});

  const calGoal = 2000;
  const calPct  = summary ? Math.min((summary.total_calories / calGoal) * 100, 100) : 0;

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Diet Planner"
        subtitle="Search a food to auto-fill nutrition data, then log it"
        action={
          <button
            className="btn-primary"
            onClick={() => { resetForm(); setShowModal(true); }}
          >
            <Plus size={16} /> Log Manually
          </button>
        }
      />

      {/* Date picker */}
      <div className="flex items-center gap-3 mb-5">
        <label className="text-sm text-ink-muted">Date:</label>
        <input
          type="date"
          value={date}
          max={today()}
          onChange={e => setDate(e.target.value)}
          className="input w-auto"
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {/* ── Nutrition search ── */}
      <NutritionSearch onSelect={handleNutritionSelect} />

      {/* ── Daily summary ── */}
      {summary && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-ink">Daily Summary</span>
            <span className="text-sm text-ink-muted">{summary.meal_count} meals</span>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl font-bold font-display text-ink">
              {Math.round(summary.total_calories)}
            </span>
            <span className="text-ink-muted text-sm">/ {calGoal} kcal</span>
          </div>
          <div className="h-2 rounded-full bg-surface-subtle overflow-hidden mb-4">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${calPct}%`,
                background: calPct > 95 ? '#ef4444' : calPct > 75 ? '#f59e0b' : '#10b981',
              }}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Protein', val: summary.total_protein, color: '#3b82f6', bg: 'bg-blue-50' },
              { label: 'Carbs',   val: summary.total_carbs,   color: '#f59e0b', bg: 'bg-amber-50' },
              { label: 'Fat',     val: summary.total_fat,     color: '#ef4444', bg: 'bg-red-50'   },
            ].map(({ label, val, color, bg }) => (
              <div key={label} className={`${bg} rounded-xl p-3 text-center`}>
                <p className="text-lg font-bold" style={{ color }}>{Math.round(val)}g</p>
                <p className="text-xs text-ink-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Meals list ── */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : meals.length === 0 ? (
        <Empty
          icon="🥗"
          title="No meals logged"
          subtitle={`Search a food above or manually add a meal for ${date}`}
          action={
            <button className="btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
              <Plus size={16} /> Log Meal
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {MEAL_TYPES.map(type =>
            grouped[type].length > 0 && (
              <div key={type}>
                <h3 className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2 capitalize">
                  {type}
                </h3>
                <div className="space-y-2">
                  {grouped[type].map(m => (
                    <div key={m.id} className="card flex items-center justify-between py-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ink text-sm truncate">{m.name}</p>
                        <div className="flex gap-2 text-xs mt-0.5 flex-wrap">
                          {m.calories  && <span className="font-semibold text-ink">{m.calories} kcal</span>}
                          {m.protein_g && <span className="text-blue-600">{m.protein_g}g P</span>}
                          {m.carbs_g   && <span className="text-amber-600">{m.carbs_g}g C</span>}
                          {m.fat_g     && <span className="text-red-500">{m.fat_g}g F</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="ml-3 p-1 text-ink-subtle hover:text-danger transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* ── Log / Edit modal ── */}
      <Modal
        open={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={autoFilled ? `Log: ${form.name}` : 'Log a Meal'}
      >
        {autoFilled && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 mb-4 text-xs text-blue-700">
            <Zap size={13} />
            Nutrition auto-filled from search — edit any values if needed
          </div>
        )}

        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="label">Food Name *</label>
            <input
              className="input"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Grilled Chicken Breast"
            />
          </div>

          <div>
            <label className="label">Meal Type</label>
            <select
              className="input"
              value={form.meal_type}
              onChange={e => setForm({ ...form, meal_type: e.target.value })}
            >
              {MEAL_TYPES.map(t => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Calories (kcal)</label>
              <input
                className="input"
                type="number"
                value={form.calories}
                onChange={e => setForm({ ...form, calories: e.target.value })}
                placeholder="e.g. 350"
              />
            </div>
            <div>
              <label className="label">Protein (g)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={form.protein_g}
                onChange={e => setForm({ ...form, protein_g: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={form.carbs_g}
                onChange={e => setForm({ ...form, carbs_g: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Fat (g)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={form.fat_g}
                onChange={e => setForm({ ...form, fat_g: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => { setShowModal(false); resetForm(); }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Log Meal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
