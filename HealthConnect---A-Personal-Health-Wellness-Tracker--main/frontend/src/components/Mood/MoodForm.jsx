import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarIcon, Smile, StickyNote, Zap, BrainCircuit, ShieldCheck, RefreshCcw, Eye } from 'lucide-react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

const moodMap = {
  1: { emoji: '😞', label: 'CRITICAL', color: 'text-rose-500', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.4)]', desc: 'Mental stability compromised. Immediate recalibration required.' },
  2: { emoji: '😕', label: 'DEGRADED', color: 'text-orange-400', glow: 'shadow-[0_0_15px_rgba(251,146,60,0.3)]', desc: 'Sense stat fluctuating. Perception is slightly obscured.' },
  3: { emoji: '😐', label: 'STABLE', color: 'text-slate-400', glow: 'shadow-[0_0_15px_rgba(148,163,184,0.2)]', desc: 'Neutral state. System balance maintained.' },
  4: { emoji: '🙂', label: 'OPTIMAL', color: 'text-cyan-400', glow: 'shadow-[0_0_15px_rgba(34,211,238,0.3)]', desc: 'Sense stat heightened. Cognitive focus is sharpening.' },
  5: { emoji: '😄', label: 'PERFECT', color: 'text-emerald-400', glow: 'shadow-[0_0_15px_rgba(52,211,153,0.4)]', desc: 'Mental synergy achieved. Peak awareness detected.' },
};

function MoodForm() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentMood, setCurrentMood] = useState(3);
  
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      entryDate: new Date().toISOString().slice(0, 10),
      moodRating: 3,
    },
  });

  const watchedMood = watch('moodRating');

  useEffect(() => {
    setCurrentMood(watchedMood);
  }, [watchedMood]);

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE}/mood`, data, {
        headers: { Authorization: 'Bearer ' + token },
      });

      setHasSubmitted(true);
      toast.success('SYSTEM: MENTAL SYNC FINALIZED');
    } catch (error) {
      toast.error('SYSTEM_ERROR: SYNC FAILED');
    }
  };

  return (
    <div className="relative w-full max-w-6xl mt-10 mx-auto bg-slate-950 border-2 border-cyan-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      {/* HUD HEADER */}
      <div className="flex justify-between items-center mb-10 border-b border-cyan-500/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="bg-cyan-600 p-3 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <BrainCircuit className="text-white" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-white tracking-tighter uppercase">
              Mental Quest: <span className="text-cyan-400">Sense Calibration</span>
            </h2>
            <p className="text-[10px] font-mono text-cyan-500/60 tracking-[0.3em] uppercase">Status: Syncing Cognitive Waves</p>
          </div>
        </div>
        <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Projected Gain</div>
            <div className="text-3xl font-black text-cyan-400 italic">+{currentMood * 10} EXP</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* LEFT COLUMN: SYSTEM BRIEFING OR STABILITY REPORT */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {!hasSubmitted ? (
              <motion.div 
                key="briefing"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="bg-cyan-500/5 border border-cyan-500/20 p-6 rounded-2xl relative h-full overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Eye size={120} className="text-cyan-500" />
                </div>
                <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2 font-mono uppercase italic">
                  <Zap size={20} className="animate-pulse" /> System Directive
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed font-medium italic mb-6">
                  "A Hunter's Sense stat is determined by mental clarity. Suppressing emotional data leads to system instability and reduced reaction speed."
                </p>
                <div className="space-y-4">
                   {[
                     { label: "Sense Growth", val: "+15.2%" },
                     { label: "Perception Integrity", val: "Optimal" },
                     { label: "Sync Awareness", val: "Active" }
                   ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{item.label}</span>
                      <span className="text-xs font-bold text-cyan-400">{item.val}</span>
                    </div>
                   ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="report"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className={`p-8 rounded-3xl border-2 h-full flex flex-col justify-between ${currentMood >= 4 ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]" : "border-rose-500/50 bg-rose-500/5 shadow-[0_0_30px_rgba(244,63,94,0.1)]"}`}
              >
                <div>
                  <h3 className={`text-3xl font-black italic uppercase mb-2 ${currentMood >= 4 ? "text-emerald-400" : "text-rose-400"}`}>
                     {currentMood >= 4 ? "✓ Stability High" : "⚠ Stability Low"}
                  </h3>
                  <div className="flex items-center gap-2 mb-6 text-3xl">
                    <span className={moodMap[currentMood]?.glow + " p-2 rounded-full bg-slate-900"}>{moodMap[currentMood]?.emoji}</span>
                    <span className={`font-mono text-sm tracking-widest ${moodMap[currentMood]?.color}`}>[{moodMap[currentMood]?.label}]</span>
                  </div>

                  <div className="space-y-4">
                      <p className="text-xs text-slate-400 italic font-mono uppercase tracking-tighter border-l-2 border-white/20 pl-4 py-2">
                        "{moodMap[currentMood]?.desc}"
                      </p>
                      {currentMood >= 4 ? (
                          ["SENSE STAT: HEIGHTENED", "REACTION SPEED: +5%", "PERCEPTION: UNBOUNDED"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-[10px] font-bold text-emerald-500/80 uppercase tracking-tighter">
                                  <ShieldCheck size={14} /> {txt}
                              </div>
                          ))
                      ) : (
                          ["SENSE STAT: DULLED", "MENTAL FATIGUE: DETECTED", "SUGGESTION: LOG RECOVERY SLEEP"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-[10px] font-bold text-rose-500/80 uppercase tracking-tighter">
                                  <Zap size={14} /> {txt}
                              </div>
                          ))
                      )}
                  </div>
                </div>

                <button 
                  onClick={() => { setHasSubmitted(false); reset(); }}
                  className="mt-8 flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black italic uppercase tracking-widest transition-all bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:border-cyan-500"
                >
                  <RefreshCcw size={16} /> New Calibration
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: THE INPUT TERMINAL */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-8 bg-slate-900/30 p-8 rounded-3xl border border-white/5 backdrop-blur-sm">
          
          <div className="space-y-2">
              <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                  <CalendarIcon size={14} /> Entry Date
              </label>
              <input type="date" {...register("entryDate", { required: true })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm" />
          </div>

          <div className="space-y-6">
              <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                      <Smile size={14} /> Emotional Frequency
                  </label>
                  <span className={`text-xs font-black italic ${moodMap[currentMood]?.color}`}>
                    {moodMap[currentMood]?.label}
                  </span>
              </div>
              
              <div className="relative px-2">
                <div className="flex justify-between text-2xl mb-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                  {Object.values(moodMap).map((m, i) => (
                    <span key={i} className={currentMood === i + 1 ? "opacity-100 grayscale-0 scale-125 transition-transform" : ""}>
                        {m.emoji}
                    </span>
                  ))}
                </div>
                <input 
                    type="range" min="1" max="5" 
                    {...register("moodRating", { valueAsNumber: true })}
                    className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none" 
                />
              </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-white/5">
            <label className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest flex items-center gap-2">
                <StickyNote size={14} /> Mental Log Notes
            </label>
            <textarea rows="3" {...register("notes")} placeholder="DESCRIBE THE CURRENT PSYCHOLOGICAL FREQUENCY..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 text-sm italic resize-none" />
          </div>

          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => reset()}
              className="px-6 py-3 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 font-mono text-xs uppercase transition-all">
              Discard
            </button>
            <button type="submit"
              className="px-10 py-3 bg-cyan-600 text-white rounded-xl font-black italic uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:bg-white hover:text-cyan-600 transition-all active:scale-95">
              Sync Mental Log
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MoodForm;