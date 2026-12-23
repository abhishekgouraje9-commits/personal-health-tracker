import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { CalendarIcon, Droplet, Zap, Waves, ShieldCheck, RefreshCcw, Info } from "lucide-react";
import { toast, ToastContainer, Slide } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

function WaterIntakeForm() {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      intakeDate: new Date().toISOString().slice(0, 10),
      amountInLiters: 2.0
    }
  });

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");
  const [litersLogged, setLitersLogged] = useState(0);
  
  // Watch input for live HUD updates
  const amountInLiters = watch("amountInLiters");

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("token");
      const status = data.amountInLiters >= 2.5 ? "perfect" : "stable";
      
      setLitersLogged(data.amountInLiters);
      setSyncStatus(status);

      await axios.post(`${API_BASE}/water`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHasSubmitted(true);

      toast.success("SYSTEM: MP REGENERATED");
    } catch (error) {
      console.error(error);
      toast.error("SYSTEM_ERROR: SYNC FAILED");
    }
  };

  return (
    <div className="relative w-full max-w-6xl mt-10 mx-auto bg-slate-950 border-2 border-sky-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(14,165,233,0.1)] overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      {/* HUD HEADER */}
      <div className="flex justify-between items-center mb-10 border-b border-sky-500/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="bg-sky-600 p-3 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.4)]">
            <Droplet className="text-white animate-pulse" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-white tracking-tighter uppercase">
              Restoration Quest: <span className="text-sky-400">Hydration Sync</span>
            </h2>
            <p className="text-[10px] font-mono text-sky-500/60 tracking-[0.3em] uppercase">Status: Analyzing Fluid Levels</p>
          </div>
        </div>
        <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Projected Gain</div>
            <div className="text-3xl font-black text-sky-400 italic">+{Math.round(amountInLiters * 25)} EXP</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* LEFT COLUMN: SYSTEM BRIEFING OR SYNC REPORT */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {!hasSubmitted ? (
              <motion.div 
                key="briefing"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="bg-sky-500/5 border border-sky-500/20 p-6 rounded-2xl relative h-full overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Waves size={120} className="text-sky-500" />
                </div>
                <h3 className="text-xl font-bold text-sky-400 mb-4 flex items-center gap-2 font-mono uppercase italic">
                  <Zap size={20} className="animate-pulse" /> System Directive
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed font-medium italic mb-6">
                  "Cellular integrity requires constant fluid supply. Failure to maintain hydration results in a -20% debuff to mental focus and agility stats."
                </p>
                <div className="space-y-4">
                   {[
                     { label: "Metabolic Boost", val: "+30.0%" },
                     { label: "Kidney Integrity", val: "Secure" },
                     { label: "Cognitive Focus", val: "Active" }
                   ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{item.label}</span>
                      <span className="text-xs font-bold text-sky-400">{item.val}</span>
                    </div>
                   ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="report"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className={`p-8 rounded-3xl border-2 h-full flex flex-col justify-between ${syncStatus === "perfect" ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]" : "border-sky-500/50 bg-sky-500/5 shadow-[0_0_30px_rgba(14,165,233,0.1)]"}`}
              >
                <div>
                  <h3 className={`text-3xl font-black italic uppercase mb-2 ${syncStatus === "perfect" ? "text-emerald-400" : "text-sky-400"}`}>
                     {syncStatus === "perfect" ? "✓ Optimal Sync" : "✓ Sync Complete"}
                  </h3>
                  <div className="flex items-center gap-2 mb-6">
                    <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${Math.min((litersLogged / 3) * 100, 100)}%` }} 
                        className={`h-full ${syncStatus === "perfect" ? "bg-emerald-500" : "bg-sky-500"}`} 
                       />
                    </div>
                    <span className="text-xs font-mono text-slate-400">{litersLogged}L / 3L</span>
                  </div>

                  <div className="space-y-4">
                      {syncStatus === "perfect" ? (
                          ["Metabolic Rate: PEAK", "System Toxicity: ZERO", "Mana Purity: 100%", "Fatigue Resistance: BUFFED"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-xs font-bold text-emerald-500/80 uppercase tracking-tighter">
                                  <ShieldCheck size={16} /> {txt}
                              </div>
                          ))
                      ) : (
                          ["System Stability: STABLE", "Current Hydration: NORMAL", "Warning: Log 0.5L More", "Fluid Levels: FUNCTIONAL"].map((txt, i) => (
                              <div key={i} className="flex items-center gap-3 text-xs font-bold text-sky-500/80 uppercase tracking-tighter">
                                  <Zap size={16} /> {txt}
                              </div>
                          ))
                      )}
                  </div>
                </div>

                <button 
                  onClick={() => { setHasSubmitted(false); reset(); }}
                  className="mt-8 flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black italic uppercase tracking-widest transition-all bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:border-sky-500"
                >
                  <RefreshCcw size={16} /> New Restoration
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: THE FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-8 bg-slate-900/30 p-8 rounded-3xl border border-white/5 backdrop-blur-sm">
          
          <div className="space-y-2">
              <label className="text-[10px] font-mono text-sky-500/70 uppercase tracking-widest flex items-center gap-2">
                  <CalendarIcon size={14} /> Log Date
              </label>
              <input type="date" {...register("intakeDate", { required: true })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-sky-500 outline-none transition-all font-mono text-sm" />
          </div>

          <div className="space-y-4">
              <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono text-sky-500/70 uppercase tracking-widest flex items-center gap-2">
                      <Droplet size={14} /> Restoration Volume (Liters)
                  </label>
                  <span className="text-xs font-black italic text-sky-400">
                    {amountInLiters} LITERS
                  </span>
              </div>
              <input 
                  type="range" 
                  step="0.1" 
                  min="0.1" 
                  max="5.0" 
                  {...register("amountInLiters", { valueAsNumber: true })}
                  className="w-full accent-sky-500 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none" 
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-600">
                <span>0.1 L</span>
                <span>5.0 L (MAX)</span>
              </div>
          </div>

          <div className="p-4 bg-sky-500/5 border border-sky-500/10 rounded-xl flex items-start gap-3">
            <Info className="text-sky-400 shrink-0" size={18} />
            <p className="text-[11px] text-slate-400 leading-relaxed italic">
              "System Recommendation: Consume 0.5L every 2 hours to maintain maximum stat efficiency."
            </p>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-white/5">
            <button type="button" onClick={() => reset()}
              className="px-6 py-3 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 font-mono text-xs uppercase transition-all">
              Discard
            </button>
            <button type="submit"
              className="px-10 py-3 bg-sky-600 text-white rounded-xl font-black italic uppercase tracking-widest shadow-[0_0_20px_rgba(14,165,233,0.4)] hover:bg-white hover:text-sky-600 transition-all active:scale-95">
              Initiate Sync
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WaterIntakeForm;