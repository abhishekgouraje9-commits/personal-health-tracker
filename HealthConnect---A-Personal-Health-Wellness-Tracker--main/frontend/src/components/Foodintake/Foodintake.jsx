import { api, localDate } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarIcon, StickyNote, Plus, Trash2, Utensils, Zap, ShieldCheck, RefreshCcw, Info, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function FoodIntakeForm() {
  const { register, handleSubmit, reset } = useForm();
  const [saved, setSaved] = useState(null);
  const hasSubmitted = Boolean(saved);
  const [catalog, setCatalog] = useState([]);
  useEffect(() => {
    api.get("/food-intake/catalog").then(({ data }) => setCatalog(data))
      .catch(() => toast.error("Could not load the food list. Refresh to retry."));
  }, []);
  const [liveStats, setLiveStats] = useState({ cal: 0, protein: 0, carbs: 0, fats: 0 });

  const [meals, setMeals] = useState({
    breakfast: [{ food: "", qty: 1 }],
    lunch: [{ food: "", qty: 1 }],
    dinner: [{ food: "", qty: 1 }],
    snacks: [{ food: "", qty: 1 }]
  });

  // Real-time calculation of stats as user interacts
  useEffect(() => {
    let total = { cal: 0, protein: 0, carbs: 0, fats: 0 };
    Object.values(meals).flat().forEach(item => {
      if (item.food) {
        const base = catalog.find(entry => entry.label === item.food);
        if (base) {
          total.cal += base.cal * item.qty;
          total.protein += base.protein * item.qty;
          total.carbs += base.carbs * item.qty;
          total.fats += base.fats * item.qty;
        }
      }
    });
    setLiveStats(total);
  }, [meals, catalog]);

  const addItem = (meal) => setMeals(prev => ({ ...prev, [meal]: [...prev[meal], { food: "", qty: 1 }] }));
  const removeItem = (meal, index) => setMeals(prev => ({ ...prev, [meal]: prev[meal].filter((_, i) => i !== index) }));
  const handleChange = (meal, index, field, value) => {
    const updated = [...meals[meal]];
    updated[index][field] = field === "qty" ? Math.max(1, Number(value)) : value;
    setMeals(prev => ({ ...prev, [meal]: updated }));
  };

  const onSubmit = async (data) => {
    try {
      const payload = { intakeDate: data.intakeDate || localDate(), notes: data.notes || "" };
      for (const [meal, rows] of Object.entries(meals)) {
        const entries = rows.filter(row => row.food);
        payload[meal+"Foods"] = entries.map(row => row.food);
        payload[meal+"Qty"] = entries.map(row => row.qty);
      }
      if (!liveStats.cal) return toast.error("Select at least one food.");
      const result = await api.post("/food-intake", payload);
      setSaved(result.data);
      toast.success("SYSTEM: NUTRITIONAL BUFFS APPLIED");
    } catch {
      toast.error("SYSTEM_ERROR: SYNC FAILED");
    }
  };

  const renderMeal = (mealName, label) => (
    <div className="mb-6 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-xs font-black tracking-[0.2em] text-cyan-500 uppercase flex items-center gap-2">
            <Utensils size={14} /> {label}
        </h4>
        <button type="button" onClick={() => addItem(mealName)} className="text-cyan-400 hover:text-white transition-colors">
            <Plus size={18} />
        </button>
      </div>

      {meals[mealName].map((item, index) => (
        <div key={index} className="flex gap-2 mb-2">
          <select
            value={item.food}
            onChange={(e) => handleChange(mealName, index, "food", e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-cyan-500 outline-none text-xs font-mono"
          >
            <option value="">Select Item</option>
            {catalog.filter(item => item.meal === mealName).map(item => item.label).map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <input
            type="number"
            min="1" max="100" step="1" value={item.qty}
            onChange={(e) => handleChange(mealName, index, "qty", e.target.value)}
            className="w-16 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-center text-white focus:border-cyan-500 outline-none text-xs font-mono"
          />
          <button type="button" onClick={() => removeItem(mealName, index)} className="text-rose-500 hover:text-rose-400 p-2">
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="relative w-full max-w-6xl mt-10 mx-auto bg-slate-950 border-2 border-cyan-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      {/* HUD HEADER */}
      <div className="flex justify-between items-center mb-10 border-b border-cyan-500/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="bg-cyan-600 p-3 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Utensils className="text-white" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-white tracking-tighter uppercase">
              Consumable Quest: <span className="text-cyan-400">Nutritional Sync</span>
            </h2>
            <p className="text-[10px] font-mono text-cyan-500/60 tracking-[0.3em] uppercase">Status: Live Stat Tracking</p>
          </div>
        </div>
        <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Projected Reward</div>
            <div className="text-3xl font-black text-cyan-400 italic">+{liveStats.protein > 60 ? 100 : 40} EXP</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">

        {/* LEFT COLUMN: LIVE SCANNER HUD */}
        <div className="lg:col-span-4">
          <AnimatePresence mode="wait">
            {!hasSubmitted ? (
              <motion.div key="briefing" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="bg-cyan-500/5 border border-cyan-500/20 p-6 rounded-2xl h-full flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-cyan-400 mb-6 flex items-center gap-2 font-mono uppercase italic">
                    <Activity size={20} className="animate-pulse" /> Live Scanner
                  </h3>

                  <div className="space-y-6">
                    <StatBox label="Energy Intake" value={`${liveStats.cal} Kcal`} color="text-amber-400" />
                    <StatBox label="Muscle Integrity" value={`${liveStats.protein}g Protein`} color="text-emerald-400" />
                    <StatBox label="Glycogen Levels" value={`${liveStats.carbs}g Carbs`} color="text-sky-400" />
                    <StatBox label="System Padding" value={`${Number(liveStats.fats.toFixed(2))}g Fats`} color="text-rose-400" />
                  </div>
                </div>

                <div className="mt-8 p-4 bg-slate-900 rounded-xl border border-white/5">
                   <p className="text-[10px] font-mono text-slate-500 uppercase leading-relaxed">
                     Choose food and quantity to preview your sample totals.
                   </p>
                </div>
              </motion.div>
            ) : (
              <motion.div key="report" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-3xl border-2 border-emerald-500/50 bg-emerald-500/5 h-full flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-3xl font-black italic text-emerald-400 uppercase mb-4 flex items-center gap-2">
                    <ShieldCheck size={32} /> Sync Success
                  </h3>
                  <p className="text-slate-400 text-sm font-mono mb-8 italic">Saved to food history for {saved.intakeDate}.</p>

                  <div className="space-y-4">
                      {[saved.totalCalories+" kcal", saved.totalProtein+" g protein", saved.totalCarbs+" g carbs", Number(saved.totalFats.toFixed(2))+" g fats"].map((txt, i) => (
                          <div key={i} className="flex items-center gap-3 text-xs font-bold text-emerald-500/80 uppercase tracking-tighter">
                              <Zap size={14} className="fill-emerald-500" /> {txt}
                          </div>
                      ))}
                  </div>
                </div>

                <button onClick={() => { setSaved(null); reset(); setMeals({ breakfast: [{ food: "", qty: 1 }], lunch: [{ food: "", qty: 1 }], dinner: [{ food: "", qty: 1 }], snacks: [{ food: "", qty: 1 }] }); }}
                  className="mt-8 w-full py-4 rounded-xl font-black italic uppercase tracking-widest bg-slate-900 text-white border border-white/10 hover:border-emerald-500 transition-all">
                  <RefreshCcw className="inline mr-2" size={16} /> New Meal Sync
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: INPUT HUD */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-8 space-y-4">
          <div className="flex gap-4 mb-4">
             <div className="flex-1 space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon size={14} /> Log Date
                </label>
                <input type="date" {...register("intakeDate")} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none text-sm font-mono" defaultValue={localDate()} />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <p className="text-xs text-slate-300">Nutrition values are illustrative per sample portion. Use for demos only.</p>
                  {renderMeal("breakfast", "Morning Recovery")}
            {renderMeal("lunch", "Mid-Day Fortification")}
            {renderMeal("dinner", "Evening Maintenance")}
            {renderMeal("snacks", "Sub-Consumables")}
          </div>

          <div className="space-y-2 pt-4">
            <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                <StickyNote size={14} /> Intake Notes
            </label>
            <textarea {...register("notes")} placeholder="DESCRIBE FLAVOR PROFILE OR DIGESTION SYNC..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 text-sm italic resize-none" rows="2" />
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-white/5">
            <button disabled={hasSubmitted} type="submit" className="disabled:opacity-40 group relative px-12 py-4 bg-cyan-600 text-white rounded-xl font-black italic uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:bg-white hover:text-cyan-600 transition-all active:scale-95 overflow-hidden">
              <span className="relative z-10 flex items-center gap-2">{hasSubmitted ? "Saved" : "Save meal"} <Zap size={18} /></span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Sub-component for Live Scanner Stats
function StatBox({ label, value, color }) {
  return (
    <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-white/5">
      <span className="text-[10px] font-mono text-slate-500 uppercase">{label}</span>
      <span className={`text-sm font-black italic ${color}`}>{value}</span>
    </div>
  );
}

export default FoodIntakeForm;
