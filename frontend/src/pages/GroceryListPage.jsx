// src/pages/GroceryListPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { PageHeader, Empty, Spinner, ErrorBanner } from '../components/ui';
import { Plus, Trash2, Check } from 'lucide-react';

const CATEGORIES = ['produce','dairy','meat','grains','other'];

export default function GroceryListPage() {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [form,    setForm]    = useState({ name:'', quantity:'', unit:'', category:'other' });
  const [adding,  setAdding]  = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const res = await api.get('/recipes/grocery/list');
      setItems(res.data);
    } catch (e) { setError(e.response?.data?.message || 'Failed to load'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setAdding(true);
    try {
      const res = await api.post('/recipes/grocery/list', form);
      setItems(i => [...i, res.data]);
      setForm({ name:'', quantity:'', unit:'', category:'other' });
    } catch (e) { setError('Failed to add item'); }
    finally { setAdding(false); }
  };

  const toggleItem = async (id) => {
    const res = await api.patch(`/recipes/grocery/${id}/toggle`);
    setItems(items.map(i => i.id === id ? res.data : i));
  };

  const deleteItem = async (id) => {
    await api.delete(`/recipes/grocery/${id}`);
    setItems(items.filter(i => i.id !== id));
  };

  const clearChecked = async () => {
    const checked = items.filter(i => i.is_checked);
    await Promise.all(checked.map(i => api.delete(`/recipes/grocery/${i.id}`)));
    setItems(items.filter(i => !i.is_checked));
  };

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const catItems = items.filter(i => i.category === cat);
    if (catItems.length) acc[cat] = catItems;
    return acc;
  }, {});

  const checkedCount = items.filter(i => i.is_checked).length;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Grocery List"
        subtitle={`${items.length - checkedCount} items remaining`}
        action={
          checkedCount > 0 && (
            <button className="btn-ghost text-sm text-danger" onClick={clearChecked}>
              Clear checked ({checkedCount})
            </button>
          )
        }
      />

      {/* Add item form */}
      <form onSubmit={handleAdd} className="card mb-6">
        <p className="text-sm font-semibold text-ink mb-3">Add Item</p>
        <div className="flex gap-2 flex-wrap">
          <input
            className="input flex-1 min-w-[160px]"
            placeholder="Item name"
            value={form.name}
            onChange={e => setForm({...form, name:e.target.value})}
            required
          />
          <input
            className="input w-20"
            placeholder="Qty"
            value={form.quantity}
            onChange={e => setForm({...form, quantity:e.target.value})}
          />
          <input
            className="input w-20"
            placeholder="Unit"
            value={form.unit}
            onChange={e => setForm({...form, unit:e.target.value})}
          />
          <select
            className="input w-28"
            value={form.category}
            onChange={e => setForm({...form, category:e.target.value})}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="btn-primary" disabled={adding}>
            <Plus size={16}/> Add
          </button>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={fetchItems} />}

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : items.length === 0 ? (
        <Empty icon="🛒" title="Your grocery list is empty" subtitle="Add items above or generate from a recipe" />
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([cat, catItems]) => (
            <div key={cat}>
              <h3 className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2 capitalize">
                {cat}
              </h3>
              <div className="card divide-y divide-surface-border p-0 overflow-hidden">
                {catItems.map(item => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 px-4 py-3 transition-colors
                      ${item.is_checked ? 'bg-surface-muted' : 'bg-white'}`}
                  >
                    <button
                      onClick={() => toggleItem(item.id)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors
                        ${item.is_checked
                          ? 'bg-success border-success text-white'
                          : 'border-surface-border hover:border-brand-500'}`}
                    >
                      {item.is_checked && <Check size={12} strokeWidth={3}/>}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${item.is_checked ? 'line-through text-ink-subtle' : 'text-ink'}`}>
                        {item.name}
                      </p>
                      {item.recipe_name && (
                        <p className="text-xs text-ink-subtle">From: {item.recipe_name}</p>
                      )}
                    </div>

                    {(item.quantity || item.unit) && (
                      <span className="text-sm text-ink-muted font-mono">
                        {item.quantity} {item.unit}
                      </span>
                    )}

                    <button
                      onClick={() => deleteItem(item.id)}
                      className="text-ink-subtle hover:text-danger transition-colors p-1"
                    >
                      <Trash2 size={14}/>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
