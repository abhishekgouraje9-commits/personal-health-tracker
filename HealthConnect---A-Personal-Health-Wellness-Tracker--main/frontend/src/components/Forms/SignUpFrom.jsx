import { api, useHealth, checkHealth } from "../../api.js";
import { Link } from "react-router-dom";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { User, Mail, Lock, Activity, Ruler, Weight, ArrowRight, ArrowLeft, ShieldCheck, Zap, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SignUpForm() {
  const [phase, setPhase] = useState(1); // 1: Credentials, 2: Biometrics
  const health = useHealth();
  const [showPassword, setShowPassword] = useState(false);
  const [isAwakening, setIsAwakening] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
    reset,
  } = useForm();

  const nextPhase = async () => {
    const fields = phase === 1 ? ["name", "email", "password"] : [];
    const isValid = await trigger(fields);
    if (isValid) setPhase(phase + 1);
  };

  const prevPhase = () => setPhase(phase - 1);

  const onSubmit = async (data) => {
    setIsAwakening(true);
    try {

      await api.post(`/auth/register`, data);
      toast.success("Registration complete. Use Sign in below.");
      reset();
      setPhase(1);
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed. If the server is starting, try again in a minute.";
      toast.error(message);
    } finally {
      setIsAwakening(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-mono relative overflow-hidden">
      {/* Background System Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-slate-900/60 backdrop-blur-xl border-2 border-cyan-500/20 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_80px_rgba(0,0,0,0.6)] relative z-10"
      >
        {/* Progress Header */}
        <div className="mb-10">
          <div className="flex justify-between items-end mb-4">
             <div>
                <h1 className="text-3xl font-black italic text-white uppercase tracking-tighter">Identity <span className="text-cyan-500">Registration</span></h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] font-bold mt-1">Status: Initializing Phase {phase}/2</p>
             </div>
             <div className="text-right">
                <p className="text-[10px] text-cyan-500/40 uppercase font-black">Sync_Rate</p>
                <p className="text-xl font-black italic text-cyan-400 leading-none">{phase === 1 ? '45%' : '92%'}</p>
             </div>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
             <motion.div
                animate={{ width: phase === 1 ? '45%' : '100%' }}
                className="h-full bg-cyan-500 shadow-[0_0_15px_#06b6d4]"
             />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <p role="note" className="rounded-xl border border-cyan-400/25 bg-cyan-500/5 px-4 py-3 text-sm leading-5 text-cyan-100">Portfolio demo • Use a made-up email and fictional entries only.
            {health.storage === "Temporary" && " Accounts and data reset when the server sleeps or restarts."}
            {health.storage === "Persistent" && " Records are saved between visits."}
            {health.status !== "Online" && <span className="block mt-2 font-bold text-amber-200" role="status">
              {health.status === "Unavailable" ?
                <button type="button" className="underline" onClick={checkHealth}>Server unavailable. Retry</button>
                : "Starting the API. This can take up to three minutes."}
            </span>}</p>
          <AnimatePresence mode="wait">
            {phase === 1 ? (
              <motion.div
                key="phase1"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <SystemInput label="User Alias" icon={<User size={18}/>} placeholder="Enter Name..." register={register("name", { required: "Identity required" })} error={errors.name} />
                <SystemInput label="Neural Link (Email)" icon={<Mail size={18}/>} type="email" placeholder="hunter@system.com" register={register("email", { required: "Email required" })} error={errors.email} />
                <div className="relative">
                    <SystemInput
                        label="Security Key (Password)"
                        icon={<Lock size={18}/>}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        register={register("password", { required: "Key required", minLength: { value: 8, message: "Use at least 8 characters" } })}
                        error={errors.password}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 bottom-4 text-slate-500 hover:text-cyan-400 transition-colors">
                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="phase2"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SystemInput label="Age Cycle" icon={<Activity size={18}/>} type="number" placeholder="Yrs" register={register("age", { required: true, valueAsNumber: true })} error={errors.age} />
                    <SystemInput label="Mass (KG)" icon={<Weight size={18}/>} type="number" placeholder="Kg" register={register("weight", { required: true, valueAsNumber: true })} error={errors.weight} />
                </div>
                <SystemInput label="Stature (Inches)" icon={<Ruler size={18}/>} type="number" step="0.1" placeholder="Height in Inches" register={register("height", { required: true, valueAsNumber: true })} error={errors.height} />

                <div className="space-y-3">
                   <label className="text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest block">Biological Gender</label>
                   <div className="flex gap-4">
                      {["MALE", "FEMALE", "OTHER"].map((g) => (
                        <label key={g} className="flex-1 relative cursor-pointer group">
                           <input type="radio" value={g} {...register("gender", { required: true })} className="peer hidden" />
                           <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl text-center text-[10px] font-bold text-slate-500 peer-checked:border-cyan-500 peer-checked:text-cyan-400 peer-checked:bg-cyan-500/10 transition-all uppercase tracking-tighter">
                              {g}
                           </div>
                        </label>
                      ))}
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-6 border-t border-white/5">
            {phase === 2 && (
              <button
                type="button"
                onClick={prevPhase}
                className="p-4 bg-slate-800 text-slate-400 rounded-2xl hover:bg-slate-700 transition-all"
              >
                <ArrowLeft size={20} />
              </button>
            )}

            {phase === 1 ? (
              <button
                type="button"
                onClick={nextPhase}
                className="flex-1 bg-slate-800 hover:bg-white hover:text-slate-950 text-cyan-400 p-4 rounded-2xl font-black italic uppercase tracking-widest transition-all flex items-center justify-center gap-3 group"
              >
                Proceed to Biometrics <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isAwakening || health.status !== "Online"}
                className="flex-1 bg-cyan-600 hover:bg-white text-slate-950 p-4 rounded-2xl font-black italic uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(6,182,212,0.4)] flex items-center justify-center gap-3 group disabled:opacity-50"
              >
                {isAwakening ? (
                    <> <RefreshCw className="animate-spin" size={20}/> Awakening User... </>
                ) : (
                    <> <ShieldCheck size={20}/> Finalize Registration </>
                )}
              </button>
            )}
          </div>
        </form>
        <Link className="block text-center text-cyan-300 mt-5 underline" to="/login">Sign in</Link>

        {/* Footer HUD Decor */}
        <div className="mt-10 flex justify-between items-center text-[9px] font-bold text-slate-700 uppercase tracking-[0.3em]">
           <span className="flex items-center gap-2">
              <Zap size={10} className="text-cyan-500" /> Secure Protocol Linked
           </span>
           <span>Version: 2.1.0-S</span>
        </div>
      </motion.div>
    </div>
  );
}

// Sub-component for Inputs
const SystemInput = ({ label, icon, error, register, ...props }) => (
  <div className="space-y-2 group">
    <label className="text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest flex items-center gap-2 group-focus-within:text-cyan-400 transition-colors">
      {icon} {label}
    </label>
    <input
      {...register}
      {...props}
      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm shadow-inner group-hover:border-slate-700"
    />
    {error && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tighter px-2">{error.message || "Data missing"}</p>}
  </div>
);
