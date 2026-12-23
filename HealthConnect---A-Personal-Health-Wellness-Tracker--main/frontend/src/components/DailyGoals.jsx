import { API_BASE } from "../api.js";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Flame, Footprints, Clock, CalendarDays, Zap, Award, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

function DailyGoals() {
  const [projectedExp, setProjectedExp] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      caloriesBurned: 0,
      outOfCaloriesBurned: 2000,
      stepsTaken: 0,
      targetSteps: 10000,
      spendWorkoutTime: 0,
      outOfWorkoutTime: 60,
      date: new Date().toISOString().slice(0, 10),
    },
  });

  // Watch values for live EXP calculation
  const values = watch();

  useEffect(() => {
    const calExp = (values.caloriesBurned / values.outOfCaloriesBurned) * 150;
    const stepExp = (values.stepsTaken / values.targetSteps) * 100;
    const workExp = (values.spendWorkoutTime / values.outOfWorkoutTime) * 250;
    
    // Total EXP capped at 500 per day for balance
    const total = Math.round(Math.min(calExp + stepExp + workExp, 500));
    setProjectedExp(isNaN(total) ? 0 : total);
  }, [values]);

  const onSubmit = async (data) => {
    try {
      // Add the calculated EXP to the payload for the backend to verify
      const payload = { ...data, earnedExp: projectedExp };
      await axios.post(`${API_BASE}/progress`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
        console.error("System Error:", error);
    }
  };

  return (
    <div className="relative w-full max-w-4xl mt-10 mx-auto bg-slate-950 border-2 border-cyan-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden">
      
      {/* Cinematic Background Glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 blur-[100px]" />
      
      {/* Header Area */}
      <div className="flex justify-between items-center mb-10 border-b border-cyan-500/20 pb-6">
        <div>
          <h2 className="text-4xl font-black italic text-white tracking-tighter uppercase flex items-center gap-3">
            <Target className="text-cyan-400 animate-pulse" />
            Daily Quest: <span className="text-cyan-400">Preparation</span>
          </h2>
          <p className="text-xs font-mono text-cyan-500/50 mt-1 uppercase tracking-widest">
            Complete the goals to earn experience points
          </p>
        </div>
        <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Projected Reward</div>
            <div className="text-3xl font-black text-yellow-400 italic">+{projectedExp} EXP</div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: Data Entry */}
        <div className="space-y-6">
          <QuestInput 
            label="Date of Quest" 
            icon={<CalendarDays />} 
            type="date" 
            register={register("date")} 
          />

          <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 space-y-4">
            <QuestInput 
                label="Strength Training (Calories)" 
                icon={<Flame className="text-orange-500" />} 
                register={register("caloriesBurned")} 
                targetRegister={register("outOfCaloriesBurned")}
                currentValue={values.caloriesBurned}
                targetValue={values.outOfCaloriesBurned}
            />
            <QuestInput 
                label="Agility Training (Steps)" 
                icon={<Footprints className="text-emerald-500" />} 
                register={register("stepsTaken")} 
                targetRegister={register("targetSteps")}
                currentValue={values.stepsTaken}
                targetValue={values.targetSteps}
            />
            <QuestInput 
                label="Endurance Training (Minutes)" 
                icon={<Clock className="text-cyan-500" />} 
                register={register("spendWorkoutTime")} 
                targetRegister={register("outOfWorkoutTime")}
                currentValue={values.spendWorkoutTime}
                targetValue={values.outOfWorkoutTime}
            />
          </div>
        </div>

        {/* Right Column: Visual HUD */}
        <div className="flex flex-col justify-center items-center bg-cyan-500/5 rounded-3xl border border-cyan-500/10 p-8">
            <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="88" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-slate-800" />
                    <motion.circle 
                        cx="96" cy="96" r="88" fill="transparent" stroke="currentColor" strokeWidth="8" 
                        strokeDasharray={553}
                        initial={{ strokeDashoffset: 553 }}
                        animate={{ strokeDashoffset: 553 - (553 * (projectedExp / 500)) }}
                        className="text-cyan-400 shadow-[0_0_15px_#22d3ee]"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <Zap className="text-cyan-400 mb-1" />
                    <span className="text-4xl font-black text-white italic">{(projectedExp/500 * 100).toFixed(0)}%</span>
                    <span className="text-[10px] font-mono text-cyan-500/60 uppercase">Completion</span>
                </div>
            </div>

            <div className="mt-10 w-full space-y-4">
                <div className="flex justify-between items-center bg-slate-900 p-3 rounded-xl border border-white/5">
                    <span className="text-xs font-bold text-slate-400 uppercase">Quest Reward</span>
                    <span className="text-sm font-black text-cyan-400 italic">S-Rank Trophy</span>
                </div>
                <button
                    type="submit"
                    className="w-full group relative overflow-hidden bg-cyan-500 py-4 rounded-xl text-slate-950 font-black uppercase tracking-widest hover:bg-white transition-colors"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        Update Progress <Award size={20} />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </button>
            </div>
        </div>
      </form>

      {/* Success Notification */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-cyan-400 text-slate-950 px-8 py-3 rounded-full font-black italic shadow-[0_0_30px_#22d3ee]"
          >
            QUEST COMPLETED! DATA SYNCED.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Sub-component for inputs to keep main code clean
function QuestInput({ label, icon, type = "number", register, targetRegister, currentValue, targetValue }) {
    const progress = Math.min((currentValue / targetValue) * 100, 100);
    
    return (
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                {icon} {label}
            </label>
            <div className="flex gap-2">
                <input 
                    type={type} {...register} 
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm" 
                />
                {targetRegister && (
                    <input 
                        type="number" {...targetRegister} 
                        className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-500 focus:border-cyan-500 outline-none transition-all font-mono text-sm" 
                        placeholder="Target"
                    />
                )}
            </div>
            {targetRegister && (
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }} animate={{ width: `${progress}%` }}
                        className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"
                    />
                </div>
            )}
        </div>
    );
}

export default DailyGoals;