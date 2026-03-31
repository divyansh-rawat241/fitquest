// src/pages/WorkoutPlanPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { PageHeader, Modal, Empty, Spinner, ErrorBanner } from '../components/ui';
import { Plus, Trash2, ChevronDown, ChevronUp, Zap } from 'lucide-react';

const CATEGORIES = ['strength', 'cardio', 'hiit', 'flexibility'];

/* ─── Muscle group exercise data ─────────────────────────────────────────── */
const MUSCLE_GROUPS = {
  chest: {
    label: 'Chest',
    description: 'Pectoralis Major & Minor',
    exercises: [
      { name: 'Barbell Bench Press',    sets: 4, reps: '6–10',  weight: '60–100 kg', primary: true },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', weight: '20–30 kg',  primary: true },
      { name: 'Cable Crossover',        sets: 3, reps: '12–15', weight: '15–25 kg',  primary: false },
      { name: 'Dips (Chest Focus)',      sets: 3, reps: '10–15', weight: 'BW+',       primary: false },
      { name: 'Push-Ups',               sets: 4, reps: '15–20', weight: 'BW',         primary: false },
    ],
  },
  shoulders: {
    label: 'Shoulders',
    description: 'Anterior, Medial & Posterior Deltoids',
    exercises: [
      { name: 'Overhead Press',  sets: 4, reps: '6–8',   weight: '50–80 kg', primary: true },
      { name: 'Lateral Raises',  sets: 4, reps: '15–20', weight: '8–15 kg',  primary: true },
      { name: 'Arnold Press',    sets: 3, reps: '10–12', weight: '15–25 kg', primary: false },
      { name: 'Front Raises',    sets: 3, reps: '12–15', weight: '8–12 kg',  primary: false },
      { name: 'Face Pulls',      sets: 3, reps: '15–20', weight: '15–25 kg', primary: false },
    ],
  },
  biceps: {
    label: 'Biceps',
    description: 'Biceps Brachii & Brachialis',
    exercises: [
      { name: 'Barbell Curl',  sets: 4, reps: '8–12',  weight: '30–50 kg', primary: true },
      { name: 'Dumbbell Curl', sets: 3, reps: '10–12', weight: '12–20 kg', primary: true },
      { name: 'Hammer Curl',   sets: 3, reps: '10–12', weight: '12–20 kg', primary: false },
      { name: 'Preacher Curl', sets: 3, reps: '10–12', weight: '25–40 kg', primary: false },
      { name: 'Cable Curl',    sets: 3, reps: '12–15', weight: '20–30 kg', primary: false },
    ],
  },
  triceps: {
    label: 'Triceps',
    description: 'Triceps Brachii (Long, Lateral & Medial Head)',
    exercises: [
      { name: 'Skull Crushers',       sets: 4, reps: '8–10',  weight: '25–40 kg', primary: true },
      { name: 'Tricep Pushdown',      sets: 4, reps: '10–15', weight: '30–45 kg', primary: true },
      { name: 'Close-Grip Bench',     sets: 4, reps: '8–10',  weight: '50–70 kg', primary: false },
      { name: 'Dips (Triceps Focus)', sets: 3, reps: '10–15', weight: 'BW',        primary: false },
      { name: 'Overhead Extension',   sets: 3, reps: '12–15', weight: '20–35 kg', primary: false },
    ],
  },
  abs: {
    label: 'Abs',
    description: 'Rectus Abdominis & Obliques',
    exercises: [
      { name: 'Plank',              sets: 3, reps: '60 s',  weight: 'BW',       primary: true },
      { name: 'Hanging Leg Raises', sets: 4, reps: '15–20', weight: 'BW',       primary: true },
      { name: 'Cable Crunch',       sets: 3, reps: '15–20', weight: '20–30 kg', primary: false },
      { name: 'Russian Twist',      sets: 3, reps: '20–30', weight: '5–15 kg',  primary: false },
      { name: 'Crunches',           sets: 4, reps: '20–25', weight: 'BW',        primary: false },
    ],
  },
  back: {
    label: 'Back',
    description: 'Latissimus Dorsi, Rhomboids & Trapezius',
    exercises: [
      { name: 'Deadlift',         sets: 4, reps: '4–6',   weight: '80–150 kg', primary: true },
      { name: 'Pull-Ups',         sets: 4, reps: '6–12',  weight: 'BW+',       primary: true },
      { name: 'Bent-Over Row',    sets: 4, reps: '8–10',  weight: '60–100 kg', primary: true },
      { name: 'Lat Pulldown',     sets: 3, reps: '10–12', weight: '50–80 kg',  primary: false },
      { name: 'Seated Cable Row', sets: 3, reps: '10–12', weight: '50–70 kg',  primary: false },
    ],
  },
  legs: {
    label: 'Legs',
    description: 'Quadriceps, Hamstrings, Glutes & Calves',
    exercises: [
      { name: 'Barbell Squat',     sets: 4, reps: '6–8',   weight: '80–140 kg',  primary: true },
      { name: 'Leg Press',         sets: 4, reps: '10–15', weight: '100–200 kg', primary: true },
      { name: 'Romanian Deadlift', sets: 3, reps: '8–12',  weight: '60–100 kg',  primary: false },
      { name: 'Walking Lunges',    sets: 3, reps: '12–16', weight: '20–40 kg',   primary: false },
      { name: 'Leg Curl',          sets: 4, reps: '10–15', weight: '30–60 kg',   primary: false },
      { name: 'Calf Raises',       sets: 4, reps: '15–20', weight: '40–80 kg',   primary: false },
    ],
  },
};

/* ─── SVG Body Map ────────────────────────────────────────────────────────── */
function BodyMap({ selected, onSelect }) {
  const isOn    = (m) => selected === m;
  const fill    = (m) => isOn(m) ? '#ef4444' : '#2d4a7a';
  const opacity = (m) => isOn(m) ? 0.95 : 0.28;
  const mp      = (m) => ({
    fill: fill(m),
    fillOpacity: opacity(m),
    onClick: () => onSelect(isOn(m) ? null : m),
    style: { cursor: 'pointer', transition: 'fill 0.18s, fill-opacity 0.18s' },
  });

  const BodySilhouette = () => (
    <>
      <circle cx="70" cy="27" r="22" fill="#162033" stroke="#1e40af" strokeWidth="1.2"/>
      <rect x="62" y="47" width="16" height="14" rx="3" fill="#162033"/>
      <path d="M 34,60 Q 70,54 106,60 L 109,178 L 31,178 Z" fill="#162033" stroke="#1e40af" strokeWidth="0.8"/>
      <path d="M 31,178 L 109,178 L 113,202 L 27,202 Z" fill="#111827"/>
      <path d="M 11,72 L 31,63 L 33,138 L 9,142 Z"    fill="#162033" stroke="#1e40af" strokeWidth="0.7"/>
      <path d="M 109,63 L 129,72 L 131,142 L 107,138 Z" fill="#162033" stroke="#1e40af" strokeWidth="0.7"/>
      <path d="M 9,142 L 33,138 L 30,194 L 6,196 Z"   fill="#111827"/>
      <path d="M 107,138 L 131,142 L 134,196 L 110,194 Z" fill="#111827"/>
      <path d="M 31,202 L 68,202 L 66,302 L 28,298 Z"   fill="#162033" stroke="#1e40af" strokeWidth="0.7"/>
      <path d="M 72,202 L 109,202 L 112,298 L 74,302 Z" fill="#162033" stroke="#1e40af" strokeWidth="0.7"/>
      <path d="M 28,298 L 66,302 L 62,355 L 24,352 Z"  fill="#111827"/>
      <path d="M 74,302 L 112,298 L 116,352 L 78,355 Z" fill="#111827"/>
    </>
  );

  return (
    <div className="flex gap-8 justify-center items-start select-none py-2">
      {/* FRONT */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-[10px] font-bold tracking-widest text-ink-muted uppercase">Front</span>
        <svg viewBox="0 0 140 370" style={{ width: 118, filter: 'drop-shadow(0 4px 16px rgba(30,64,175,0.18))' }}>
          <defs>
            <radialGradient id="bfG" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#1e3a5f"/>
              <stop offset="100%" stopColor="#0a1628"/>
            </radialGradient>
          </defs>
          <BodySilhouette/>
          {/* Shoulders */}
          <ellipse cx="21" cy="78" rx="14" ry="10" {...mp('shoulders')}/>
          <ellipse cx="119" cy="78" rx="14" ry="10" {...mp('shoulders')}/>
          {/* Chest */}
          <path d="M 40,62 Q 70,56 100,62 L 102,112 Q 70,118 38,112 Z" {...mp('chest')}/>
          {/* Biceps */}
          <path d="M 11,88 Q 20,82 30,86 L 32,132 Q 21,137 10,134 Z" {...mp('biceps')}/>
          <path d="M 110,86 Q 120,82 129,88 L 130,134 Q 119,137 108,132 Z" {...mp('biceps')}/>
          {/* Abs */}
          <path d="M 42,114 L 98,114 L 96,174 L 44,174 Z" {...mp('abs')}/>
          {/* Quads */}
          <path d="M 33,204 L 67,204 L 64,296 L 30,292 Z" {...mp('legs')}/>
          <path d="M 73,204 L 107,204 L 110,292 L 76,296 Z" {...mp('legs')}/>
        </svg>
      </div>

      {/* BACK */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-[10px] font-bold tracking-widest text-ink-muted uppercase">Back</span>
        <svg viewBox="0 0 140 370" style={{ width: 118, filter: 'drop-shadow(0 4px 16px rgba(30,64,175,0.18))' }}>
          <BodySilhouette/>
          {/* Rear Shoulders */}
          <ellipse cx="21" cy="78" rx="14" ry="10" {...mp('shoulders')}/>
          <ellipse cx="119" cy="78" rx="14" ry="10" {...mp('shoulders')}/>
          {/* Back / Lats / Traps */}
          <path d="M 38,62 Q 70,56 102,62 L 105,174 L 35,174 Z" {...mp('back')}/>
          {/* Triceps */}
          <path d="M 11,88 Q 20,82 30,86 L 32,132 Q 21,137 10,134 Z" {...mp('triceps')}/>
          <path d="M 110,86 Q 120,82 129,88 L 130,134 Q 119,137 108,132 Z" {...mp('triceps')}/>
          {/* Glutes + Hamstrings */}
          <path d="M 33,204 L 67,204 L 64,296 L 30,292 Z" {...mp('legs')}/>
          <path d="M 73,204 L 107,204 L 110,292 L 76,296 Z" {...mp('legs')}/>
        </svg>
      </div>
    </div>
  );
}

/* ─── Exercises for selected muscle ─────────────────────────────────────── */
function MuscleExercises({ muscleKey }) {
  const g = MUSCLE_GROUPS[muscleKey];
  if (!g) return null;
  return (
    <div className="mt-5 pt-4 border-t border-surface-border">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0"/>
        <h3 className="font-bold text-ink">{g.label} Exercises</h3>
        <span className="text-xs text-ink-muted hidden sm:block">— {g.description}</span>
      </div>
      <div className="space-y-2">
        {g.exercises.map((ex, i) => (
          <div
            key={i}
            className={`flex items-center justify-between rounded-xl px-4 py-3 border ${
              ex.primary ? 'bg-red-50 border-red-200' : 'bg-surface-muted border-surface-border'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                ex.primary ? 'bg-red-500 text-white' : 'bg-surface-subtle text-ink-muted'
              }`}>{i + 1}</div>
              <div>
                <p className="font-semibold text-sm text-ink">{ex.name}</p>
                {ex.primary && <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Key Exercise</span>}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="font-semibold text-ink">{ex.sets}×{ex.reps}</span>
              <span className="px-2 py-0.5 bg-surface-subtle rounded-lg hidden sm:block">{ex.weight}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────────────────────── */
export default function WorkoutPlanPage() {
  const [activeTab,      setActiveTab]      = useState('explorer');
  const [selectedMuscle, setSelectedMuscle] = useState(null);
  const [workouts,  setWorkouts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [expanded,  setExpanded]  = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState({
    name:'', description:'', category:'strength', duration_min:'', xp_reward:50, is_public:false,
    exercises:[{ name:'', sets:'', reps:'', weight_kg:'', notes:'' }],
  });

  const fetchWorkouts = useCallback(async () => {
    try {
      setError('');
      const res = await api.get('/workouts');
      setWorkouts(res.data);
    } catch (e) { setError(e.response?.data?.message || 'Failed to load workouts'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchWorkouts(); }, [fetchWorkouts]);

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/workouts', form);
      setShowModal(false); resetForm(); fetchWorkouts();
    } catch (e) { alert(e.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this workout?')) return;
    await api.delete(`/workouts/${id}`);
    setWorkouts(w => w.filter(x => x.id !== id));
  };

  const resetForm = () => setForm({
    name:'', description:'', category:'strength', duration_min:'', xp_reward:50, is_public:false,
    exercises:[{ name:'', sets:'', reps:'', weight_kg:'', notes:'' }],
  });

  const addExercise = () => setForm(f => ({ ...f, exercises:[...f.exercises,{name:'',sets:'',reps:'',weight_kg:'',notes:''}] }));
  const updateEx = (i, field, val) => setForm(f => { const e=[...f.exercises]; e[i]={...e[i],[field]:val}; return{...f,exercises:e}; });
  const removeEx = (i) => setForm(f => ({ ...f, exercises:f.exercises.filter((_,idx)=>idx!==i) }));

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Workout Plan"
        subtitle="Explore muscles or manage your workout templates"
        action={
          <button className="btn-primary" onClick={() => { setActiveTab('myworkouts'); setShowModal(true); }}>
            <Plus size={16}/> New Workout
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-surface-muted rounded-xl">
        {[{ key:'explorer', label:'🏋️ Muscle Explorer' },{ key:'myworkouts', label:'📋 My Workouts' }].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
              activeTab===t.key ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}>{t.label}</button>
        ))}
      </div>

      {/* ── MUSCLE EXPLORER ── */}
      {activeTab === 'explorer' && (
        <div className="card">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="font-bold text-ink">Select a Muscle Group</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {selectedMuscle ? `Showing exercises for ${MUSCLE_GROUPS[selectedMuscle]?.label}` : 'Tap a muscle on the body or use the buttons below'}
              </p>
            </div>
            {selectedMuscle && (
              <button onClick={() => setSelectedMuscle(null)}
                className="text-xs border border-surface-border rounded-lg px-2 py-1 text-ink-muted hover:text-ink transition-colors">
                Clear
              </button>
            )}
          </div>

          <BodyMap selected={selectedMuscle} onSelect={setSelectedMuscle}/>

          {/* Quick-select buttons */}
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            {Object.entries(MUSCLE_GROUPS).map(([key, { label }]) => (
              <button key={key} onClick={() => setSelectedMuscle(selectedMuscle===key ? null : key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  selectedMuscle===key
                    ? 'bg-red-500 border-red-500 text-white shadow-sm'
                    : 'bg-surface-muted border-surface-border text-ink-muted hover:border-red-400 hover:text-red-500'
                }`}>{label}</button>
            ))}
          </div>

          {selectedMuscle
            ? <MuscleExercises muscleKey={selectedMuscle}/>
            : (
              <div className="mt-6 text-center py-8 border-t border-surface-border">
                <div className="text-3xl mb-2">👆</div>
                <p className="text-sm text-ink-muted font-medium">Select a muscle to see exercises</p>
                <p className="text-xs text-ink-subtle mt-1">Highlighted areas in red = selected muscle group</p>
              </div>
            )
          }
        </div>
      )}

      {/* ── MY WORKOUTS ── */}
      {activeTab === 'myworkouts' && (
        <>
          {error && <ErrorBanner message={error} onRetry={fetchWorkouts}/>}
          {loading ? (
            <div className="flex justify-center py-20"><Spinner/></div>
          ) : workouts.length === 0 ? (
            <Empty icon="🏋️" title="No workouts yet" subtitle="Create your first workout template"
              action={<button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={16}/> Create Workout</button>}/>
          ) : (
            <div className="space-y-3">
              {workouts.map(w => (
                <div key={w.id} className="card">
                  <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(expanded===w.id?null:w.id)}>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-ink">{w.name}</h3>
                        <span className="badge badge-brand capitalize">{w.category}</span>
                        {w.is_public && <span className="badge badge-green">Public</span>}
                      </div>
                      <p className="text-xs text-ink-muted">{w.exercise_count} exercises · {w.duration_min||'—'} min · +{w.xp_reward} XP</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={e => { e.stopPropagation(); handleDelete(w.id); }} className="p-1.5 text-ink-subtle hover:text-danger transition-colors"><Trash2 size={15}/></button>
                      {expanded===w.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                    </div>
                  </div>
                  {expanded===w.id && (
                    <div className="mt-4 pt-4 border-t border-surface-border">
                      {w.description && <p className="text-sm text-ink-muted mb-3">{w.description}</p>}
                      <WorkoutExercises workoutId={w.id}/>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); resetForm(); }} title="Create Workout">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="label">Workout Name *</label><input className="input" value={form.name} onChange={e => setForm({...form,name:e.target.value})} required/></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Category</label>
              <select className="input" value={form.category} onChange={e => setForm({...form,category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><label className="label">Duration (min)</label><input className="input" type="number" value={form.duration_min} onChange={e => setForm({...form,duration_min:e.target.value})}/></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">XP Reward</label><input className="input" type="number" value={form.xp_reward} onChange={e => setForm({...form,xp_reward:Number(e.target.value)})}/></div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="pub" checked={form.is_public} onChange={e => setForm({...form,is_public:e.target.checked})}/>
              <label htmlFor="pub" className="text-sm text-ink-muted">Make public</label>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Exercises</label>
              <button type="button" onClick={addExercise} className="text-xs text-brand-600 hover:underline">+ Add exercise</button>
            </div>
            <div className="space-y-3">
              {form.exercises.map((ex, i) => (
                <div key={i} className="bg-surface-muted rounded-xl p-3 space-y-2">
                  <div className="flex gap-2">
                    <input className="input flex-1" placeholder="Exercise name" value={ex.name} onChange={e => updateEx(i,'name',e.target.value)}/>
                    {form.exercises.length>1 && <button type="button" onClick={() => removeEx(i)} className="text-ink-subtle hover:text-danger"><Trash2 size={14}/></button>}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input className="input" placeholder="Sets" type="number" value={ex.sets} onChange={e => updateEx(i,'sets',e.target.value)}/>
                    <input className="input" placeholder="Reps" type="number" value={ex.reps} onChange={e => updateEx(i,'reps',e.target.value)}/>
                    <input className="input" placeholder="kg" type="number" value={ex.weight_kg} onChange={e => updateEx(i,'weight_kg',e.target.value)}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-ghost" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving?'Saving…':'Create Workout'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function WorkoutExercises({ workoutId }) {
  const [exercises, setExercises] = useState([]);
  const [loading,   setLoading]   = useState(true);
  useEffect(() => {
    api.get(`/workouts/${workoutId}`).then(r => setExercises(r.data.exercises||[])).catch(()=>{}).finally(()=>setLoading(false));
  }, [workoutId]);
  if (loading) return <Spinner size={16}/>;
  if (!exercises.length) return <p className="text-sm text-ink-muted">No exercises added</p>;
  return (
    <div className="space-y-2">
      {exercises.map((ex, i) => (
        <div key={ex.id} className="flex items-center gap-3 text-sm">
          <span className="w-5 h-5 rounded-full bg-surface-subtle text-ink-muted text-xs flex items-center justify-center flex-shrink-0">{i+1}</span>
          <span className="font-medium text-ink">{ex.name}</span>
          <span className="text-ink-muted ml-auto">{ex.sets&&`${ex.sets}×${ex.reps}`}{ex.weight_kg&&` @ ${ex.weight_kg}kg`}</span>
        </div>
      ))}
    </div>
  );
}
