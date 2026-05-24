import React from 'react';
import { User, Activity, Fingerprint, Calendar, Ruler, Weight, Zap, Trophy, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserProfileCard({
  name = "Hunter",
  age = 0,
  weight = 0,
  height = 0,
  exp = 0,
  level = 1
}) {
  
  // SYSTEM CALCULATIONS
  const expNeeded = level * 500;
  const progress = Math.min((exp / expNeeded) * 100, 100);

  // DYNAMIC RANK SYSTEM
  const getRank = (lvl) => {
    if (lvl >= 80) return { label: "S-RANK", color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/50" };
    if (lvl >= 50) return { label: "A-RANK", color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/50" };
    if (lvl >= 25) return { label: "B-RANK", color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/50" };
    return { label: "E-RANK", color: "text-slate-400", bg: "bg-slate-400/10", border: "border-slate-400/50" };
  };

  const rank = getRank(level);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full bg-slate-900/80 backdrop-blur-xl border-2 border-cyan-500/20 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col relative group"
    >
      {/* GLOW DECORATION */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-cyan-500/10 blur-[80px] rounded-full group-hover:bg-cyan-500/20 transition-all duration-700" />

      {/* HEADER SECTION */}
      <div className="p-6 pb-4 flex flex-col items-center relative z-10">
        {/* AVATAR HUD */}
        <div className="relative mb-4">
          <div className="absolute inset-0 bg-cyan-500 rounded-full blur-2xl opacity-10 animate-pulse"></div>
          <div className="w-24 h-24 bg-slate-950 border-2 border-cyan-500/50 rounded-[1.5rem] flex items-center justify-center relative shadow-inner overflow-hidden">
              <User size={48} className="text-cyan-400" />
              {/* RANK BADGE OVERLAY */}
              <div className={`absolute bottom-0 w-full text-center py-0.5 text-[7px] font-black tracking-widest uppercase ${rank.bg} ${rank.color} border-t ${rank.border}`}>
                {rank.label}
              </div>
          </div>
          
          {/* LEVEL BADGE */}
          <div className="absolute -top-2 -right-2 bg-cyan-600 text-slate-950 font-black px-2 py-1 rounded-lg text-[10px] italic border-2 border-slate-950 shadow-lg skew-x-[-12deg]">
             LVL {level}
          </div>
        </div>

        <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter text-center">
            {name}
        </h2>
        
        <div className="flex items-center gap-2 mt-1">
            <span className="text-emerald-500 animate-pulse"><Shield size={10} /></span>
            <p className="text-cyan-500/60 text-[9px] font-mono tracking-[0.3em] uppercase font-bold">
                Identity_Verified
            </p>
        </div>

        {/* XP PROGRESS HUB */}
        <div className="w-full mt-6 px-2 space-y-1.5">
           <div className="flex justify-between text-[8px] font-black uppercase tracking-[0.2em]">
              <span className="text-slate-500">Exp Points</span>
              <span className="text-cyan-400">{exp} <span className="text-slate-600">/ {expNeeded}</span></span>
           </div>
           <div className="w-full bg-slate-950 h-2 rounded-full p-0.5 border border-white/5 shadow-inner">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-blue-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.4)]"
             />
           </div>
        </div>
      </div>

      {/* BODY SECTION - BIOMETRIC PARAMETERS */}
      <div className="flex-1 p-6 pt-2 space-y-3 relative z-10">
        <div className="flex items-center gap-2 mb-4 opacity-50">
            <Activity size={12} className="text-cyan-500" />
            <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-white">Biometric_Logs</span>
        </div>
        
        <AttributeRow 
          icon={<Calendar size={14} className="text-rose-400" />} 
          label="Life Cycle" 
          value={age} 
          unit="Yrs" 
          color="group-hover:border-rose-500/30"
        />
        <AttributeRow 
          icon={<Weight size={14} className="text-emerald-400" />} 
          label="Body Mass" 
          value={weight} 
          unit="Kg" 
          color="group-hover:border-emerald-500/30"
        />
        <AttributeRow 
          icon={<Ruler size={14} className="text-sky-400" />} 
          label="Stature" 
          value={height} 
          unit="Cm" 
          color="group-hover:border-sky-500/30"
        />
      </div>

      {/* FOOTER - SYSTEM STATUS */}
      <div className="px-6 py-4 bg-slate-950/60 border-t border-cyan-500/10 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
              <Zap size={10} className="text-cyan-400 animate-pulse" />
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Synchronizing...</span>
          </div>
          <div className="text-[8px] font-mono text-cyan-500/40 font-black tracking-tighter">
            REF_0x{level}SYST
          </div>
      </div>
    </motion.div>
  );
}

function AttributeRow({ icon, label, value, unit, color }) {
  return (
    <div className={`flex items-center justify-between p-3.5 bg-slate-800/40 border border-white/5 rounded-2xl transition-all duration-500 ${color} hover:bg-slate-800/80`}>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-950 rounded-xl border border-white/5 shadow-lg group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{label}</p>
      </div>
      <div className="flex items-baseline gap-1">
        <p className="text-xl font-black text-white italic tracking-tighter leading-none">{value}</p>
        <p className="text-[8px] text-slate-600 font-bold uppercase">{unit}</p>
      </div>
    </div>
  );
}