import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarIcon, StickyNote, Plus, Trash2, Utensils, Zap, ShieldCheck, RefreshCcw, Info, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const FOOD_MAP = {
  Poha: { cal: 180, protein: 4, carbs: 30, fats: 6 },
  Upma: { cal: 200, protein: 5, carbs: 32, fats: 7 },
  Eggs: { cal: 150, protein: 12, carbs: 1, fats: 10 },
  Milk: { cal: 120, protein: 6, carbs: 12, fats: 5 },
  Rice: { cal: 130, protein: 2.5, carbs: 28, fats: 0.3 },
  Dal: { cal: 180, protein: 9, carbs: 30, fats: 2 },
  Paneer: { cal: 260, protein: 18, carbs: 6, fats: 20 },
  Salad: { cal: 80, protein: 2, carbs: 10, fats: 1 }
};

const FOOD_ALIAS = {
  "Vegetable Poha": "Poha", "Masala Oats": "Upma", "Idli with Sambar": "Rice",
  "Egg Bhurji": "Eggs", "Boiled Eggs": "Eggs", "Milk": "Milk",
  "Dal (Moong/Tur)": "Dal", "Mixed Vegetable Sabzi": "Salad", "Brown Rice": "Rice",
  "Whole Wheat Roti": "Rice", "Paneer Curry": "Paneer", "Rajma": "Dal",
  "Chole": "Dal", "Curd/Raita": "Milk", "Light Dal": "Dal",
  "Grilled Paneer": "Paneer", "Vegetable Soup": "Salad", "Moong Dal Khichdi": "Rice",
  "Roasted Makhana": "Salad", "Boiled Chana": "Dal", "Apple": "Salad",
  "Guava": "Salad", "Orange": "Salad", "Buttermilk (Chaas)": "Milk",
  "Handful Almonds": "Paneer", "Papaya": "Salad"
};

function FoodIntakeForm() {
  const { register, handleSubmit, reset } = useForm();
  const [hasSubmitted, setHasSubmitted] = useState(false);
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
        const base = FOOD_MAP[FOOD_ALIAS[item.food] || item.food];
        if (base) {
          total.cal += base.cal * item.qty;
          total.protein += base.protein * item.qty;
          total.carbs += base.carbs * item.qty;
          total.fats += base.fats * item.qty;
        }
      }
    });
    setLiveStats(total);
  }, [meals]);

  const addItem = (meal) => setMeals(prev => ({ ...prev, [meal]: [...prev[meal], { food: "", qty: 1 }] }));
  const removeItem = (meal, index) => setMeals(prev => ({ ...prev, [meal]: prev[meal].filter((_, i) => i !== index) }));
  const handleChange = (meal, index, field, value) => {
    const updated = [...meals[meal]];
    updated[index][field] = field === "qty" ? Math.max(1, Number(value)) : value;
    setMeals(prev => ({ ...prev, [meal]: updated }));
  };

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem('token');
      const payload = {
        intakeDate: data.intakeDate || new Date().toISOString().slice(0, 10),
        breakfastFoods: meals.breakfast.map(m => m.food).filter(Boolean),
        breakfastQty: meals.breakfast.map(m => m.qty),
        lunchFoods: meals.lunch.map(m => m.food).filter(Boolean),
        lunchQty: meals.lunch.map(m => m.qty),
        dinnerFoods: meals.dinner.map(m => m.food).filter(Boolean),
        dinnerQty: meals.dinner.map(m => m.qty),
        snacksFoods: meals.snacks.map(m => m.food).filter(Boolean),
        snacksQty: meals.snacks.map(m => m.qty),
        notes: data.notes || ''
      };

      await axios.post(`${API_BASE}/food-intake`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setHasSubmitted(true);
      toast.success("SYSTEM: NUTRITIONAL BUFFS APPLIED");
    } catch (error) {
      toast.error("SYSTEM_ERROR: SYNC FAILED");
    }
  };

  const renderMeal = (mealName, label, options) => (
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
            {options.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <input
            type="number"
            value={item.qty}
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
            <div className="text-3xl font-black text-cyan-400 italic">+{liveStats.protein > 50 ? 100 : 40} EXP</div>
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
                    <StatBox label="System Padding" value={`${liveStats.fats}g Fats`} color="text-rose-400" />
                  </div>
                </div>

                <div className="mt-8 p-4 bg-slate-900 rounded-xl border border-white/5">
                   <p className="text-[10px] font-mono text-slate-500 uppercase leading-relaxed">
                     "System: Consume high protein items to increase the Growth Potential multiplier."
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
                  <p className="text-slate-400 text-sm font-mono mb-8 italic">"All nutrients mapped to your DNA. Physical limits expanding..."</p>
                  
                  <div className="space-y-4">
                      {["Nutrient Absorption: 100%", "Fatigue Reset: ACTIVE", "Strength Modifier: +2.1%", "Metabolic Rate: STEADY"].map((txt, i) => (
                          <div key={i} className="flex items-center gap-3 text-xs font-bold text-emerald-500/80 uppercase tracking-tighter">
                              <Zap size={14} className="fill-emerald-500" /> {txt}
                          </div>
                      ))}
                  </div>
                </div>

                <button onClick={() => { setHasSubmitted(false); reset(); setMeals({ breakfast: [{ food: "", qty: 1 }], lunch: [{ food: "", qty: 1 }], dinner: [{ food: "", qty: 1 }], snacks: [{ food: "", qty: 1 }] }); }}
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
                <input type="date" {...register("intakeDate")} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none text-sm font-mono" defaultValue={new Date().toISOString().slice(0, 10)} />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderMeal("breakfast", "Morning Recovery", ["Vegetable Poha","Masala Oats","Idli with Sambar","Egg Bhurji","Milk","Boiled Eggs"])}
            {renderMeal("lunch", "Mid-Day Fortification", ["Dal (Moong/Tur)","Mixed Vegetable Sabzi","Brown Rice","Paneer Curry","Rajma"])}
            {renderMeal("dinner", "Evening Maintenance", ["Light Dal","Grilled Paneer","Vegetable Soup","Moong Dal Khichdi"])}
            {renderMeal("snacks", "Sub-Consumables", ["Apple","Orange","Roasted Makhana","Boiled Chana","Papaya"])}
          </div>

          <div className="space-y-2 pt-4">
            <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                <StickyNote size={14} /> Intake Notes
            </label>
            <textarea {...register("notes")} placeholder="DESCRIBE FLAVOR PROFILE OR DIGESTION SYNC..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 text-sm italic resize-none" rows="2" />
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-white/5">
            <button type="submit" className="group relative px-12 py-4 bg-cyan-600 text-white rounded-xl font-black italic uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:bg-white hover:text-cyan-600 transition-all active:scale-95 overflow-hidden">
              <span className="relative z-10 flex items-center gap-2">Initiate Sync <Zap size={18} /></span>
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