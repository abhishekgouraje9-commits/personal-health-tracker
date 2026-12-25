import { useHealth } from "../../api.js";
import React from "react";
import { motion } from "framer-motion";
import { Zap, Terminal, ShieldCheck, Cpu } from "lucide-react";

const Footer = () => {
  const health = useHealth();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-slate-950 border-t border-cyan-500/20 pt-12 pb-6 overflow-hidden">
      {/* Background Decorative Blur */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-24 bg-cyan-500/5 blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">

          {/* 1. SYSTEM IDENTITY */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-cyan-500 rounded-md">
                <Zap size={16} className="text-slate-950 fill-slate-950" />
              </div>
              <span className="text-xl font-black italic text-white uppercase tracking-tighter">
                The <span className="text-cyan-500">System</span>
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-loose max-w-xs">
              Personal Health Tracker • Portfolio demo. Use fictional data only.
            </p>
          </div>

          {/* 2. CORE PROTOCOLS */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em] mb-2">Core_Protocols</h4>
            <FooterLink label="API" value={health.status} color="text-emerald-500" />
            <FooterLink label="Storage" value={health.storage} color="text-cyan-400" />
            <FooterLink label="Last health check" value={health.ms == null ? "Pending" : health.ms + " ms"} color="text-blue-500" />
          </div>

          {/* 3. SYSTEM QUOTES */}
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl backdrop-blur-sm flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2 text-slate-600">
               <Terminal size={12} />
               <span className="text-[9px] font-bold uppercase tracking-widest">System_Message</span>
            </div>
            <p className="text-xs italic text-slate-400 font-medium leading-relaxed">
              "The only way to survive in this world is to continuously level up."
            </p>
          </div>
        </div>

        {/* BOTTOM METADATA BAR */}
        <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-6">
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em]">
              © {currentYear} Shadow_Health_Systems
            </p>
            <div className="hidden md:flex items-center gap-4 border-l border-white/10 pl-6 h-4">
               <span className="flex items-center gap-1.5 text-[8px] font-black text-slate-500 uppercase">
                  <Cpu size={10} /> v2.4.0-S
               </span>
               <span className="flex items-center gap-1.5 text-[8px] font-black text-slate-500 uppercase">
                  <ShieldCheck size={10} /> Secure_Link
               </span>
            </div>
          </div>

          {/* PULSING STATUS */}
          <div className="flex items-center gap-3 px-4 py-1.5 bg-slate-900 rounded-full border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
             <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]" />
             <span className="text-[9px] font-mono font-black text-white uppercase tracking-tighter">
                API • {health.status}
             </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Helper for protocol links
const FooterLink = ({ label, value, color }) => (
  <div className="flex justify-between items-center group cursor-pointer">
    <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest group-hover:text-slate-400 transition-colors">
      {label}
    </span>
    <span className={`text-[10px] font-black italic uppercase ${color}`}>
      {value}
    </span>
  </div>
);

export default Footer;
