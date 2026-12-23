import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  CalendarIcon, Dumbbell, Clock, Flame, 
  Footprints, ShieldAlert, Zap, Award, Swords 
} from 'lucide-react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

function WorkoutForm() {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      activityDate: new Date().toISOString().slice(0, 10),
      difficulty: 'C-Rank'
    }
  });

  const [expPreview, setExpPreview] = useState(0);
  const watchedFields = watch(['durationMinutes', 'caloriesBurned', 'stepsTaken']);

  // Calculate live EXP preview based on system logic
  useEffect(() => {
    const duration = parseInt(watchedFields[0]) || 0;
    const calories = parseInt(watchedFields[1]) || 0;
    const steps = parseInt(watchedFields[2]) || 0;
    
    const calculatedExp = Math.round((duration * 2) + (calories * 0.5) + (steps * 0.01));
    setExpPreview(calculatedExp);
  }, [watchedFields]);

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE}/activity`, data, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      toast.success('QUEST COMPLETED: EXP GAINED!');
      reset();
    } catch (error) {
      console.error('Error adding activity:', error);
      toast.error('QUEST FAILED: SYSTEM ERROR');
    }
  };

  return (
    <div className="w-full max-w-6xl mt-10 mx-auto bg-slate-950 border-2 border-cyan-500/20 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden relative">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
      
      {/* System HUD Header */}
      <div className="flex justify-between items-center mb-10 border-b border-cyan-500/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="bg-cyan-500 p-3 rounded-lg shadow-[0_0_15px_#06b6d4]">
            <Swords className="text-slate-950" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-white tracking-tighter uppercase">
              Daily Quest: <span className="text-cyan-400">Physical Training</span>
            </h2>
            <p className="text-[10px] font-mono text-cyan-500/50 tracking-[0.3em] uppercase">Status: Initializing Entry...</p>
          </div>
        </div>
        <div className="hidden md:block text-right">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">System Time</span>
            <p className="text-cyan-400 font-bold">{new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* Left Column: Briefing & Rewards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/50 border border-cyan-500/20 p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                <ShieldAlert size={120} className="text-cyan-500" />
            </div>
            <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Zap size={20} className="animate-pulse" /> SYSTEM NOTICE
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed font-medium italic">
              "Training is the only way to break through your current limits. Failure to log physical progress results in stat stagnation."
            </p>
            <div className="mt-6 space-y-3">
                <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-500 uppercase">Growth Potential:</span>
                    <span className="text-emerald-400">HIGH</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" />
                </div>
            </div>
          </div>

          {/* Reward HUD */}
          <div className="bg-cyan-500/5 border border-cyan-500/10 p-6 rounded-2xl">
            <h4 className="text-xs font-mono text-cyan-500/60 uppercase tracking-widest mb-4">Projected Rewards</h4>
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-white/5 p-4 rounded-xl flex flex-col items-center">
                    <Award className="text-yellow-400 mb-1" size={24} />
                    <span className="text-2xl font-black text-white italic">+{expPreview}</span>
                    <span className="text-[10px] text-slate-500 uppercase">Total EXP</span>
                </div>
                <div className="bg-slate-900 border border-white/5 p-4 rounded-xl flex flex-col items-center">
                    <Zap className="text-emerald-400 mb-1" size={24} />
                    <span className="text-2xl font-black text-white italic">S-RANK</span>
                    <span className="text-[10px] text-slate-500 uppercase">Potential</span>
                </div>
            </div>
          </div>
        </div>

        {/* Right Column: Input Terminal */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-5 bg-slate-900/30 p-8 rounded-3xl border border-white/5 backdrop-blur-sm">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date */}
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon size={14} /> Date of Quest
                </label>
                <input
                    type="date"
                    {...register("activityDate", { required: true })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm"
                />
            </div>

            {/* Difficulty/Rank Selector (Added Feature) */}
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                    <Award size={14} /> Quest Rank
                </label>
                <select 
                    {...register("difficulty")}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm appearance-none"
                >
                    <option value="E-Rank">E-Rank (Light)</option>
                    <option value="C-Rank">C-Rank (Moderate)</option>
                    <option value="A-Rank">A-Rank (Intense)</option>
                    <option value="S-Rank">S-Rank (Overload)</option>
                </select>
            </div>
          </div>

          {/* Workout Type */}
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                <Dumbbell size={14} /> Training Type
            </label>
            <input
                type="text"
                {...register("workoutType", { required: "Type required" })}
                placeholder="e.g. UPPER BODY STRENGTH"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 text-sm font-bold uppercase"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Duration */}
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2 text-center justify-center">
                    <Clock size={14} /> Duration
                </label>
                <input
                    type="number"
                    {...register("durationMinutes", { required: true, min: 1 })}
                    placeholder="Min"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-white focus:border-cyan-500 outline-none transition-all text-sm font-bold"
                />
            </div>
            {/* Calories */}
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2 text-center justify-center">
                    <Flame size={14} /> Energy
                </label>
                <input
                    type="number"
                    {...register("caloriesBurned", { required: true, min: 0 })}
                    placeholder="Kcal"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-white focus:border-cyan-500 outline-none transition-all text-sm font-bold"
                />
            </div>
            {/* Steps */}
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2 text-center justify-center">
                    <Footprints size={14} /> Agility
                </label>
                <input
                    type="number"
                    {...register("stepsTaken", { required: true, min: 0 })}
                    placeholder="Steps"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-white focus:border-cyan-500 outline-none transition-all text-sm font-bold"
                />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-8">
            <button
              type="button"
              onClick={() => reset()}
              className="px-6 py-3 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 font-mono text-xs uppercase tracking-widest transition-all"
            >
              Discard
            </button>
            <button
              type="submit"
              className="group relative px-10 py-3 bg-cyan-500 text-slate-950 rounded-xl font-black italic uppercase tracking-tighter overflow-hidden hover:bg-white transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
            >
              <span className="relative z-10">Complete Quest</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WorkoutForm;