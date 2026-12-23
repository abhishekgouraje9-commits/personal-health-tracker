import { API_BASE } from "../../api.js";
import { toast } from "react-toastify";
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarIcon, Clock, Star, StickyNote, Zap, Moon, ShieldCheck, Info, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

function SleepForm() {
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      sleepDate: new Date().toISOString().slice(0, 10),
      startTime: "22:00",
      endTime: "06:00"
    }
  });

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [sleepStatus, setSleepStatus] = useState("");
  const [sleepHours, setSleepHours] = useState(0);
  const [qualityPercent, setQualityPercent] = useState(60);
  const [manaRecovered, setManaRecovered] = useState(0);

  const startTime = watch("startTime");
  const endTime = watch("endTime");

  const calculateSleep = (start, end) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let startMins = sh * 60 + sm;
    let endMins = eh * 60 + em;
    let diff = endMins - startMins;
    if (diff < 0) diff += 24 * 60;
    return parseFloat((diff / 60).toFixed(1));
  };

  useEffect(() => {
    const hours = calculateSleep(startTime, endTime);
    setSleepHours(hours);
    const recovery = Math.round((hours * 12.5) * (qualityPercent / 100));
    setManaRecovered(Math.min(recovery, 100));
  }, [startTime, endTime, qualityPercent]);

  const convertToRating = (percent) => {
    if (percent <= 20) return 1;
    if (percent <= 40) return 2;
    if (percent <= 60) return 3;
    if (percent <= 80) return 4;
    return 5;
  };

  const getQualityLabel = (percent) => {
    if (percent <= 20) return "CRITICAL";
    if (percent <= 40) return "LOW";
    if (percent <= 60) return "STABLE";
    if (percent <= 80) return "OPTIMAL";
    return "PERFECT";
  };

  const onSubmit = async (data) => {
    try {
      const hours = calculateSleep(data.startTime, data.endTime);
      const qualityRating = convertToRating(qualityPercent);
      const status = hours >= 7 && qualityRating >= 3 ? "good" : "bad";

      setSleepStatus(status);

      const payload = {
        sleepDate: data.sleepDate,
        sleepStartTime: data.startTime,
        sleepEndTime: data.endTime,
        qualityRating: qualityRating,
        notes: data.notes
      };

      await axios.post(`${API_BASE}/sleep`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setHasSubmitted(true);

      // We don't reset immediately so the user can see their report on the left
    } catch (error) {
      toast.error("Sleep entry was not saved. Please try again.");
    }
  };

  return (
    <div className="relative w-full max-w-6xl mt-10 mx-auto bg-slate-950 border-2 border-indigo-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(99,102,241,0.1)] overflow-hidden">
      
      {/* HUD HEADER */}
      <div className="flex justify-between items-center mb-10 border-b border-indigo-500/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-3 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)]">
            <Moon className="text-white" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-white tracking-tighter uppercase">
              Recovery Quest: <span className="text-indigo-400">Deep Rest</span>
            </h2>
            <p className="text-[10px] font-mono text-indigo-500/60 tracking-[0.3em] uppercase">Status: Restoring Vitality</p>
          </div>
        </div>
        <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Projected Recovery</div>
            <div className="text-3xl font-black text-indigo-400 italic">{manaRecovered}% MP</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* LEFT COLUMN: SYSTEM BRIEFING OR RECOVERY REPORT */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {!hasSubmitted ? (
              <motion.div 
                key="briefing"
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 20 }}
                className="bg-indigo-500/5 border border-indigo-500/20 p-6 rounded-2xl relative h-full overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <ShieldCheck size={120} className="text-indigo-500" />
                </div>
                <h3 className="text-xl font-bold text-indigo-400 mb-4 flex items-center gap-2 font-mono uppercase italic">
                  <Zap size={20} className="animate-pulse" /> System Directive
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed font-medium italic mb-6">
                  "Rest is not a weakness. It is the tactical recalibration of your physical and mental essence. Log your downtime to finalize the daily sync."
                </p>
                <div className="space-y-4">
                   {[
                     { label: "Cognitive Sync", val: "20-40%" },
                     { label: "Heart Integrity", val: "Optimal" },
                     { label: "Cellular Repair", val: "Active" }
                   ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{item.label}</span>
                      <span className="text-xs font-bold text-indigo-400">{item.val}</span>
                    </div>
                   ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="report"
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, scale: 1.05 }}
                className={`p-8 rounded-3xl border-2 h-full flex flex-col justify-between ${sleepStatus === "good" ? "border-green-500/50 bg-green-500/5 shadow-[0_0_30px_rgba(34,197,94,0.1)]" : "border-red-500/50 bg-red-500/5 shadow-[0_0_30px_rgba(239,68,68,0.1)]"}`}
              >
                <div>
                  <h3 className={`text-3xl font-black italic uppercase mb-2 ${sleepStatus === "good" ? "text-green-400" : "text-red-400"}`}>
                     {sleepStatus === "good" ? "✓ Sync Perfect" : "⚠ Sync Degraded"}
                  </h3>
                  <div className="flex items-center gap-2 mb-6">
                    <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${manaRecovered}%` }} 
                        className={`h-full ${sleepStatus === "good" ? "bg-green-500" : "bg-red-500"}`} 
                       />
                    </div>
                    <span className="text-xs font-mono text-slate-400">{manaRecovered}%</span>
                  </div>

                  <div className="space-y-4">
                      {sleepStatus === "good" ? (
                          ["Cellular Integrity: RESTORED", "Mana Reserves: FULL", "Strength Stat: +1.5%", "Mental Clarity: OPTIMAL"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-xs font-bold text-green-500/80 uppercase tracking-tighter">
                                  <ShieldCheck size={16} /> {txt}
                              </div>
                          ))
                      ) : (
                          ["Cellular Integrity: PARTIAL", "Mana Reserves: LOW", "Exhaustion Debuff: ACTIVE", "Suggested: +2H Rest"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-xs font-bold text-red-500/80 uppercase tracking-tighter">
                                  <Zap size={16} /> {txt}
                              </div>
                          ))
                      )}
                  </div>
                </div>

                <button 
                  onClick={() => { setHasSubmitted(false); reset(); }}
                  className="mt-8 flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black italic uppercase tracking-widest transition-all bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:border-indigo-500"
                >
                  <RefreshCcw size={16} /> New Sync
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: THE FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-6 bg-slate-900/30 p-8 rounded-3xl border border-white/5 backdrop-blur-sm">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon size={14} /> Log Date
                </label>
                <input type="date" {...register("sleepDate", { required: true })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all font-mono text-sm" />
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                    <Info size={14} /> Total Duration
                </label>
                <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-indigo-400 font-black italic">
                    {sleepHours} HOURS RECORDED
                </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={14} /> Start Time (PM)
                </label>
                <input type="time" {...register("startTime", { required: true })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all font-mono" />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={14} className="rotate-180" /> End Time (AM)
                </label>
                <input type="time" {...register("endTime", { required: true })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all font-mono" />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                    <Star size={14} /> Quality Threshold
                </label>
                <span className={`text-xs font-black italic ${qualityPercent > 60 ? 'text-indigo-400' : 'text-slate-500'}`}>
                    {getQualityLabel(qualityPercent)}
                </span>
            </div>
            <input type="range" min="0" max="100" value={qualityPercent}
                onChange={(e) => {
                    setQualityPercent(e.target.value);
                    setValue("qualityRating", convertToRating(e.target.value));
                }}
                className="w-full accent-indigo-500 cursor-pointer" />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono text-indigo-500/70 uppercase tracking-widest flex items-center gap-2">
                <StickyNote size={14} /> Recovery Notes
            </label>
            <textarea rows="2" {...register("notes")} placeholder="SYSTEM LOG: DREAMS, DISTURBANCES, OR RECOVERY LEVEL..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 text-sm italic resize-none" />
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={() => reset()}
              className="px-6 py-3 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 font-mono text-xs uppercase transition-all">
              Discard
            </button>
            <button type="submit"
              className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-black italic uppercase tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:bg-white hover:text-indigo-600 transition-all active:scale-95">
              Log Recovery
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SleepForm;