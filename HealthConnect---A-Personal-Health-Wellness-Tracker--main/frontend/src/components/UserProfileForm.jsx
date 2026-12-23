import { API_BASE } from "../api.js";
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, ShieldCheck, Zap, RefreshCcw, Edit3, Save, X, Activity, Fingerprint, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function UserProfileForm() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm();

  const [isLoading, setIsLoading] = useState(false);
  const [isEditable, setIsEditable] = useState(false);
  const [bmi, setBmi] = useState(null);
  const [systemStats, setSystemStats] = useState({ level: 1, exp: 0 });

  const API_URL = `${API_BASE}/user/me`;

  // Watchers for live calculation
  const weight = watch("weight");
  const height = watch("height");
  const name = watch("name");

  // XP Progress Calculation (Assuming 500 XP per Level as per backend logic)
  const expNeeded = systemStats.level * 500;
  const progress = Math.min((systemStats.exp / expNeeded) * 100, 100);

  // Live BMI Calculation
  useEffect(() => {
    if (weight && height && height > 0) {
      const heightInMeters = height * 0.0254; // inches → meters
      const bmiValue = weight / (heightInMeters * heightInMeters);
      setBmi(bmiValue.toFixed(1));
    }
  }, [weight, height]);

  const getBmiCategory = (bmi) => {
    if (!bmi) return { label: "N/A", color: "text-slate-500" };
    if (bmi < 18.5) return { label: "Underweight", color: "text-blue-400" };
    if (bmi < 24.9) return { label: "Optimal Weight", color: "text-emerald-400" };
    if (bmi < 29.9) return { label: "Overweight", color: "text-amber-400" };
    return { label: "Obese", color: "text-rose-500" };
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(API_URL, {
          headers: { "Authorization": `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Sync failed");
        const userData = await response.json();
        
        // Update form and system stats
        reset(userData);
        setSystemStats({ level: userData.level, exp: userData.exp });
      } catch (error) {
        toast.error("SYSTEM_ERROR: Identity sync failed.");
      }
    };
    fetchUserData();
  }, [reset]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Update failed");
      toast.success("SYSTEM: IDENTITY PARAMETERS SYNCHRONIZED");
      setIsEditable(false);
    } catch (error) {
      toast.error("SYSTEM_ERROR: Parameter sync failed");
    } finally {
      setIsLoading(false);
    }
  };

  const bmiData = getBmiCategory(bmi);

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-10 pt-28">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto bg-slate-900/40 backdrop-blur-xl border border-cyan-500/20 rounded-[3rem] overflow-hidden shadow-[0_0_80px_rgba(6,182,212,0.05)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          
          {/* LEFT PANEL: SYSTEM STATUS & LEVEL */}
          <div className="lg:col-span-4 bg-cyan-500/[0.03] p-10 border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col items-center text-center">
            
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-cyan-500 rounded-3xl blur-3xl opacity-10"></div>
              <div className="w-40 h-40 bg-slate-950 border-4 border-cyan-500/50 rounded-[2.5rem] flex items-center justify-center relative shadow-2xl rotate-3">
                <User size={80} className="text-cyan-400 -rotate-3" />
                <div className="absolute -top-4 -right-4 bg-cyan-600 text-slate-950 font-black px-4 py-1.5 rounded-xl text-sm italic border-2 border-slate-950 shadow-lg">
                   LVL {systemStats.level}
                </div>
              </div>
            </div>

            <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter mb-2">
              {name || "Hunter"}
            </h2>
            <div className="flex items-center gap-2 text-cyan-500/60 text-[10px] font-mono tracking-[0.4em] uppercase mb-10">
                <ShieldCheck size={12} /> Rank C User
            </div>

            {/* XP PROGRESS HUB */}
            <div className="w-full space-y-6 mb-10">
               <div className="flex justify-between items-end">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Experience Status</p>
                  <p className="text-xs font-black text-cyan-400 italic">{systemStats.exp} / {expNeeded} XP</p>
               </div>
               <div className="w-full bg-slate-800/50 h-2 rounded-full overflow-hidden border border-white/5">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-cyan-600 to-blue-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
                 />
               </div>
            </div>

            {/* BIOMETRIC SCANNER HUD */}
            <div className="w-full space-y-4 bg-slate-950/80 p-8 rounded-[2rem] border border-white/5 shadow-inner">
              <div className="flex items-center justify-center gap-2 text-slate-500">
                <Activity size={14} className="animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Bio-Metric Analysis</span>
              </div>
              <div className="py-2">
                <p className="text-5xl font-black italic text-white tracking-tighter">{bmi || "--.-"}</p>
                <p className="text-[9px] font-mono text-slate-600 uppercase mt-2 tracking-widest font-bold">Health Index BMI</p>
              </div>
              <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest inline-block border bg-white/5 ${bmiData.color}`}>
                {bmiData.label}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: CORE PARAMETER FORM */}
          <div className="lg:col-span-8 p-10 md:p-16">
            <div className="flex justify-between items-center mb-12">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20">
                  <Fingerprint className="text-cyan-500" size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-black italic text-white uppercase tracking-tight">User Parameters</h3>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Identity Encryption: 256-Bit</p>
                </div>
              </div>
              
              <AnimatePresence mode="wait">
                {!isEditable ? (
                  <motion.button 
                    key="edit"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    onClick={() => setIsEditable(true)} 
                    className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 text-cyan-400 rounded-2xl hover:bg-white hover:text-slate-950 transition-all font-black text-xs uppercase italic tracking-widest shadow-lg"
                  >
                    <Edit3 size={16} /> Modify Data
                  </motion.button>
                ) : (
                  <motion.button 
                    key="cancel"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    onClick={() => { setIsEditable(false); reset(); }} 
                    className="p-3 bg-rose-500/10 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all"
                  >
                    <X size={20} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <InputField label="Alias Name" register={register("name", { required: true })} disabled={!isEditable} icon={<User size={16}/>} />
                <InputField label="Hunter Age" type="number" register={register("age", { required: true, valueAsNumber: true })} disabled={!isEditable} icon={<RefreshCcw size={16}/>} />
                <InputField label="Current Weight (KG)" type="number" register={register("weight", { required: true, valueAsNumber: true })} disabled={!isEditable} icon={<Trophy size={16}/>} />
                <InputField label="Current Stature (Inches)" type="number" step="0.1" register={register("height", { required: true, valueAsNumber: true })} disabled={!isEditable} icon={<Activity size={16}/>} />
              </div>

              <div className="pt-10 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4 px-6 py-3 bg-slate-900/80 rounded-2xl border border-white/5">
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]" />
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Neural Link Stable</span>
                </div>
                
                <AnimatePresence>
                  {isEditable && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      type="submit"
                      disabled={isLoading}
                      className="group relative w-full sm:w-auto px-12 py-5 bg-cyan-600 text-slate-950 font-black italic uppercase tracking-widest text-sm rounded-2xl overflow-hidden hover:bg-white transition-all shadow-[0_0_40px_rgba(6,182,212,0.4)] active:scale-95"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        {isLoading ? <RefreshCcw className="animate-spin" size={20} /> : <><Save size={20} /> Overwrite Identity</>}
                      </span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </div>
        </div>

        {/* HUD FOOTER STATUS BAR */}
        <div className="bg-slate-950/80 px-10 py-4 border-t border-cyan-500/10 flex justify-between items-center">
          <div className="flex gap-8">
            <FooterStat label="Encryption" value="Active" color="text-emerald-500" />
            <FooterStat label="Protocol" value="V-4.0" color="text-cyan-500" />
          </div>
          <p className="text-[10px] font-mono text-cyan-500/20 uppercase tracking-[0.5em] font-black hidden md:block">Optimization_Seq_Initialized</p>
        </div>
      </motion.div>
    </div>
  );
}

// Sub-components for clean code
function InputField({ label, type = "text", register, disabled, step, icon }) {
  return (
    <div className="space-y-3 group">
      <label className="text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest flex items-center gap-2 group-focus-within:text-cyan-400 transition-colors">
        {icon} {label}
      </label>
      <input
        type={type}
        step={step}
        disabled={disabled}
        {...register}
        className={`w-full bg-slate-950/40 border-2 border-slate-800 rounded-2xl px-6 py-5 text-white focus:border-cyan-500/50 outline-none transition-all font-mono text-sm shadow-inner disabled:opacity-40 disabled:cursor-not-allowed group-hover:border-slate-700`}
      />
    </div>
  );
}

function FooterStat({ label, value, color }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{label}:</span>
      <span className={`text-[9px] font-black uppercase tracking-tighter ${color}`}>{value}</span>
    </div>
  );
}

export default UserProfileForm;