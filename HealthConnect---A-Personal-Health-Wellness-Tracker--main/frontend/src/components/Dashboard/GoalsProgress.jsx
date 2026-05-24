import React, { useState, useEffect } from 'react';
import { Target, Footprints, Clock, Zap, Award } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

export default function GoalsProgress({ tittle = "n/a" }) {
  const [dailyData, setDailyData] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // ✅ IMPROVED LOGIC: Check if title includes "Weekly" or "Daily"
  const isWeekly = tittle.toLowerCase().includes('weekly');
  const isDaily = tittle.toLowerCase().includes('daily');

  useEffect(() => {
    const fetchProgress = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const type = isWeekly ? 'weekly' : 'daily';
        const response = await axios.get(
          `http://localhost:8080/progress?type=${type}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // Debug log to see what the server returns
        console.log(`System Sync [${type}]:`, response.data);

        if (isWeekly) {
          setWeeklyData(response.data.weekly || null);
          // Weekly often needs Daily targets to calculate ratios
          setDailyData(response.data.daily || null);
        } else {
          setDailyData(response.data.daily || null);
        }
      } catch (error) {
        console.error("System Error during sync:", error);
        setErrorMsg("DATABASE_SYNC_FAILURE");
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, [tittle, isWeekly]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10 space-y-4">
        <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
        <span className="text-[10px] text-cyan-400 font-mono tracking-[0.3em] animate-pulse">DECRYPTING_DATA...</span>
      </div>
    );
  }

  return (
    <div className="h-full relative overflow-hidden bg-slate-900/60 backdrop-blur-md border border-cyan-500/20 p-6 rounded-[2rem] shadow-2xl">
      {/* Decorative HUD background */}
      <div className="absolute -top-10 -right-10 opacity-[0.03] pointer-events-none">
        <Zap size={150} className="text-cyan-500" />
      </div>

      <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-3">
        <h2 className="text-xl font-black italic tracking-tighter text-white uppercase flex items-center gap-3">
          <Award className="text-cyan-400" size={20} />
          {tittle}
        </h2>
        <div className="flex items-center gap-1.5 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
            <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse" />
            <span className="text-[8px] font-mono text-cyan-400 tracking-widest font-bold uppercase">Active</span>
        </div>
      </div>

      <div className="space-y-8">
        {/* Render Daily Quest Data */}
        {isDaily && dailyData ? (
          <>
            <GoalItem
              label="Calories_Burn"
              icon={<Target className="text-rose-500" />}
              progress={dailyData.caloriesBurned ?? 0}
              target={dailyData.outOfCaloriesBurned ?? 1}
              color="from-rose-500 to-orange-500 shadow-rose-500/20"
            />
            <GoalItem
              label="Footsteps"
              icon={<Footprints className="text-emerald-400" />}
              progress={dailyData.stepsTaken ?? 0}
              target={dailyData.targetSteps ?? 1}
              color="from-emerald-400 to-cyan-400 shadow-emerald-500/20"
            />
            <GoalItem
              label="Training_Time"
              icon={<Clock className="text-cyan-400" />}
              progress={dailyData.spendWorkoutTime ?? 0}
              target={dailyData.outOfWorkoutTime ?? 1}
              color="from-cyan-500 to-blue-600 shadow-cyan-500/20"
            />
          </>
        ) : isWeekly && weeklyData ? (
          /* Render Weekly Mission Data */
          <>
            <GoalItem
              label="Weekly_Energy"
              icon={<Target className="text-rose-500" />}
              progress={weeklyData.caloriesBurned ?? 0}
              target={(dailyData?.outOfCaloriesBurned ?? 1000) * 7}
              color="from-rose-500 to-purple-600 shadow-rose-500/20"
            />
            <GoalItem
              label="Weekly_Steps"
              icon={<Footprints className="text-emerald-400" />}
              progress={weeklyData.stepsTaken ?? 0}
              target={(dailyData?.targetSteps ?? 5000) * 7}
              color="from-emerald-400 to-teal-500 shadow-emerald-500/20"
            />
            <GoalItem
              label="Total_Training"
              icon={<Clock className="text-cyan-400" />}
              progress={weeklyData.spendWorkoutTime ?? weeklyData.spendWorkoutTimeMinutes ?? 0}
              target={(dailyData?.outOfWorkoutTime ?? 30) * 7}
              color="from-cyan-400 to-indigo-600 shadow-cyan-500/20"
            />
          </>
        ) : (
          /* Empty State / Error */
          <div className="py-10 flex flex-col items-center opacity-30">
            <Zap size={40} className="text-slate-600 mb-2" />
            <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-slate-500">
                {errorMsg || "NO_DATA_LOGGED"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function GoalItem({ label, icon, progress, target, color }) {
  const percentage = target ? Math.min((progress / target) * 100, 100) : 0;

  return (
    <div className="group">
      <div className="flex justify-between items-end mb-2 px-1">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-950 rounded-xl border border-white/5 shadow-inner">
            {icon}
          </div>
          <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase italic">
            {label}
          </span>
        </div>
        <div className="text-right">
          <span className="text-sm font-black italic text-white">{progress.toLocaleString()}</span>
          <span className="text-[9px] text-slate-600 font-bold ml-1 uppercase">/ {target.toLocaleString()}</span>
        </div>
      </div>

      <div className="relative w-full bg-slate-950 h-2.5 rounded-full border border-white/5 overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${color} shadow-[0_0_15px_rgba(255,255,255,0.1)]`}
        />
      </div>
    </div>
  );
}