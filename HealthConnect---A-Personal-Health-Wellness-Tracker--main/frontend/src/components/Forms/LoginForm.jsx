import { api, useHealth, checkHealth, setSession } from "../../api.js";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { ShieldCheck, Zap, Lock, Mail, ChevronRight, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer, Slide } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const health = useHealth();
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setIsAuthenticating(true);
    try {
      const { data: result } = await api.post("/auth/login", data);
      if (!result?.authenticated) throw new Error("Login incomplete");
      await api.get("/user/me");
      setSession(true);
      toast.success("AUTHENTICATION SUCCESSFUL");
      navigate("/dashboard");
    } catch (err) {

      toast.error(err.response?.data?.message || (err.response?.status === 401 ? "Check your login or register again if the demo reset." : "Sign-in failed. Check that cookies are enabled and retry."));
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 font-mono relative overflow-hidden p-4">
      {/* Background System Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full" />

      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-md w-full bg-slate-900/60 backdrop-blur-xl border-2 border-cyan-500/20 rounded-[2.5rem] p-8 md:p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative z-10"
      >
        {/* Header HUD */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ rotate: -10 }}
            animate={{ rotate: 0 }}
            className="inline-block p-4 bg-cyan-500/10 rounded-2xl border border-cyan-500/30 mb-6 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
          >
            <ShieldCheck className="text-cyan-400 w-10 h-10" />
          </motion.div>
          <h1 className="text-4xl font-black italic text-white tracking-tighter uppercase leading-none">
            The <span className="text-cyan-500">System</span>
          </h1>
          <p className="text-[10px] text-cyan-500/60 tracking-[0.4em] uppercase font-bold mt-3">
            Identity Synchronization Required
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <p role="note" className="rounded-xl border border-cyan-400/25 bg-cyan-500/5 px-4 py-3 text-sm leading-5 text-cyan-100">Portfolio demo • Use a made-up email and fictional entries only.
            {health.storage === "Temporary" && " Accounts and data reset when the server sleeps or restarts."}
            {health.storage === "Persistent" && " Records are saved between visits."}
            {health.status !== "Online" && <span className="block mt-2 font-bold text-amber-200" role="status">
              {health.status === "Unavailable" ?
                <button type="button" className="underline" onClick={checkHealth}>Server unavailable. Retry</button>
                : "Starting the API. This can take up to three minutes."}
            </span>}</p>
          {/* Email Input */}
          <div className="relative group">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2 block ml-2">User Email</label>
            <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input
                    {...register("email", { required: "Email is Required" })}
                    type="email"
                    placeholder="Enter credentials..."
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm group-hover:border-slate-700 shadow-inner"
                />
            </div>
            {errors.email && <p className="text-[9px] text-rose-500 mt-2 uppercase font-black tracking-tighter ml-2">{errors.email.message}</p>}
          </div>

          {/* Password Input */}
          <div className="relative group">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2 block ml-2">Secret Code</label>
            <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input
                    {...register("password", { required: "Password is Required" })}
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-12 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm group-hover:border-slate-700 shadow-inner"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors"
                >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
            </div>
            {errors.password && <p className="text-[9px] text-rose-500 mt-2 uppercase font-black tracking-tighter ml-2">{errors.password.message}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isAuthenticating || health.status !== "Online"}
            className="relative w-full bg-cyan-600 hover:bg-white text-slate-950 py-4 rounded-2xl font-black italic uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group overflow-hidden"
          >
            <AnimatePresence mode="wait">
                {isAuthenticating ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                    >
                        <Loader2 className="animate-spin" size={20} />
                        Syncing...
                    </motion.div>
                ) : (
                    <motion.div
                        key="normal"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                    >
                        Sign In <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </motion.div>
                )}
            </AnimatePresence>
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-10 text-center">
           <p className="text-xs text-slate-500 uppercase tracking-widest">
              No User Profile?{" "}
              <Link to="/signup" className="text-cyan-400 font-black hover:text-white transition-colors ml-1">
                 Register Link
              </Link>
           </p>
        </div>

        {/* HUD Decoration */}
        <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[8px] font-bold text-slate-700 uppercase tracking-[0.3em]">
           <span>Secure_Gate: v.1.0.4</span>
           <span className="flex items-center gap-1">
              <Zap size={10} className="text-cyan-500" /> {health.ms == null ? health.status : "Health check • " + health.ms + " ms"}
           </span>
        </div>
      </motion.div>
    </div>
  );
}
