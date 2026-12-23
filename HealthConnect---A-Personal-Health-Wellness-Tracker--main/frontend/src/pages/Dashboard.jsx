import { API_BASE } from "../api.js";
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, TrendingUp, Droplets, Moon, Brain } from 'lucide-react';

import UserProfileCard from '../components/Dashboard/UserProfileCard';
import GoalsProgress from '../components/Dashboard/GoalsProgress';
import DoughnutChart from '../components/Dashboard/PiChart';
import WaterIntakeChart from '../components/Dashboard/WaterIntakeChart';
import SleepTrackerChart from '../components/Dashboard/SleepTrackerChart';
import MoodChart from '../components/Dashboard/MoodChart';

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = `${API_BASE}/user/me`;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }
        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(response.data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setTimeout(() => setLoading(false), 1200);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-200 font-mono pt-24 pb-12 overflow-x-hidden relative">

      {/* 🌌 Animated Gradient Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute w-[500px] h-[500px] bg-cyan-500/10 blur-[140px] rounded-full top-[-100px] left-[-100px] animate-pulse" />
        <div className="absolute w-[400px] h-[400px] bg-indigo-500/10 blur-[140px] rounded-full bottom-[-100px] right-[-100px] animate-pulse" />
      </div>

      {/* 🎛 Noise Texture */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/noise.png')]" />

      <main className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col justify-center items-center min-h-[70vh] space-y-6"
            >
              <div className="relative">
                <div className="w-20 h-20 border-2 border-cyan-500/20 rounded-full animate-ping" />
                <Terminal className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400 animate-pulse" size={40} />
              </div>
              <p className="text-cyan-400 font-black italic tracking-[0.5em] uppercase text-xl">Initializing HUD</p>
            </motion.div>
          ) : (
            <motion.div 
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10"
            >

              {/* 👤 PROFILE */}
              <div className="w-full">
                {profile && (
                  <UserProfileCard
                    name={profile.name}
                    age={profile.age}
                    weight={profile.weight}
                    height={profile.height}
                    level={profile.level || 1}
                    exp={profile.exp || 0}
                    layout="horizontal"
                  />
                )}
              </div>

              {/* 🎯 GOALS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-2 hover:border-cyan-400/30 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 shadow-[0_0_30px_rgba(0,255,255,0.05)]">
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
                  <GoalsProgress tittle="Daily Quest: Growth" />
                </div>

                <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-2 hover:border-indigo-400/30 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 shadow-[0_0_30px_rgba(99,102,241,0.05)]">
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />
                  <GoalsProgress tittle="Weekly Quest: Mastery" />
                </div>
              </div>

              {/* 💧 WATER */}
              <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
                
                <div className="md:w-1/4 space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-[0.3em] text-cyan-400 flex items-center gap-3 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
                    <Droplets size={20} className="animate-pulse" /> Hydration
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Monitor water intake levels</p>
                </div>

                <div className="flex-1 w-full">
                  <WaterIntakeChart />
                </div>
              </div>

              {/* 🌙 SLEEP */}
              <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

                <div className="md:w-1/4 space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-[0.3em] text-indigo-400 flex items-center gap-3 drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]">
                    <Moon size={20} className="animate-pulse" /> Sleep
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Track recovery cycles</p>
                </div>

                <div className="flex-1 w-full">
                  <SleepTrackerChart />
                </div>
              </div>

              {/* 🧠 MOOD */}
              <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-rose-400/40 to-transparent" />

                <div className="md:w-1/4 space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-[0.3em] text-rose-400 flex items-center gap-3 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]">
                    <Brain size={20} className="animate-pulse" /> Mood
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Emotional tracking</p>
                </div>

                <div className="flex-1 w-full">
                  <MoodChart />
                </div>
              </div>

              {/* 🍽 NUTRITION */}
              <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] flex flex-col lg:flex-row items-center gap-12 hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300">
                
                <div className="lg:w-1/3 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
                    <TrendingUp size={12} className="text-cyan-400" />
                    <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Optimized</span>
                  </div>

                  <h2 className="text-3xl font-black italic uppercase text-white">
                    Nutrition <span className="text-cyan-400">Sync</span>
                  </h2>

                  <p className="text-slate-500 text-xs uppercase font-bold">
                    Macronutrient balance achieved
                  </p>
                </div>

                <div className="flex-1 w-full flex justify-center py-6 bg-black/30 rounded-[2.5rem] border border-white/5">
                  <DoughnutChart />
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 🧾 FOOTER */}
      <footer className="max-w-[1500px] mx-auto px-8 mt-16 flex justify-between items-center text-[9px] font-bold text-slate-500 tracking-widest uppercase">
        <div>© 2026 Health_System</div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          STATUS: ACTIVE
        </div>
      </footer>
    </div>
  );
}