import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { Calendar, Search, Trash2, Utensils, Lock, Database, RefreshCw, ChevronRight, Activity } from 'lucide-react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import { Loader } from 'rsuite';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

function FoodHistory() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');

  const token = localStorage.getItem('token');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/food-intake`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFoods(res.data);
    } catch (error) {
      toast.error('DATABASE_SYNC_ERROR: UNABLE TO RETRIEVE NUTRITION LOGS');
    } finally {
      setLoading(false);
    }
  };

  const fetchByDate = async () => {
    if (!filterDate) return toast.error('Temporal filter: Select a date');
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/food-intake/byDate?date=${filterDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFoods(res.data);
    } catch {
      toast.error('RECORD_NOT_FOUND: COORDINATES EMPTY');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('PURGE RECORD: Are you sure?')) return;
    try {
      await axios.delete(`${API_BASE}/food-intake/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFoods((prev) => prev.filter((f) => f.id !== id));
      toast.success('RECORD PURGED');
    } catch {
      toast.error('PURGE_FAILED');
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  };

  const isToday = (date) => new Date(date).toDateString() === new Date().toDateString();

  useEffect(() => { fetchAll(); }, []);

  return (
    /* FIX 1: pt-32 ensures content starts below the menu button.
       FIX 2: Removed explicit z-index so the Sidebar's z-[100] is always on top.
    */
    <div className="min-h-screen bg-slate-950 p-4 md:p-6 lg:p-10 pt-32 relative">
      
      {/* Background System Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto bg-slate-900/40 backdrop-blur-md border border-cyan-500/20 p-6 md:p-8 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
        
        {/* HUD Watermark */}
        <div className="absolute -top-10 -right-10 opacity-[0.02] pointer-events-none rotate-12">
          <Activity size={400} className="text-cyan-500" />
        </div>

        {/* Temporal HUD Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-12 gap-6 relative z-20">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-cyan-500/10 rounded-2xl border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              <Utensils className="text-cyan-400 w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black italic text-white uppercase tracking-tighter leading-none">Nutritional Archive</h1>
              <p className="text-[10px] md:text-xs font-mono text-cyan-500/60 tracking-[0.4em] uppercase mt-2 font-bold">Growth Ingredient Synchronization Logs</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-slate-950/50 p-2 rounded-2xl border border-white/5 w-full lg:w-auto">
            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
              className="bg-transparent border-none text-white px-4 py-2 focus:outline-none font-mono text-sm flex-1 lg:flex-none uppercase" />
            <button onClick={fetchByDate} className="bg-cyan-600 hover:bg-white text-slate-950 px-6 py-2.5 rounded-xl transition-all font-black italic uppercase text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Search size={16} /> Seek
            </button>
            <button onClick={fetchAll} className="p-2.5 bg-slate-800 text-cyan-400 rounded-xl border border-white/10 hover:bg-slate-700 transition-all">
              <RefreshCw size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-6">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-cyan-500 font-mono text-xs tracking-[0.5em] animate-pulse uppercase">Syncing with System Database...</p>
          </div>
        ) : (
          <div className="overflow-x-auto relative z-10 custom-scrollbar">
            <table className="w-full min-w-[1000px] border-separate border-spacing-y-4">
              <thead>
                <tr className="text-left text-[11px] font-mono text-cyan-500/40 uppercase tracking-[0.3em]">
                  <th className="px-6 py-2">Temporal_Code</th>
                  <th className="px-6 py-2">Energy_Intake</th>
                  <th className="px-6 py-2 text-center">Muscle_Integrity</th>
                  <th className="px-6 py-2 text-center">Glycogen_lvl</th>
                  <th className="px-6 py-2 text-center">Lipid_Sync</th>
                  <th className="px-6 py-2 text-right">System_Access</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {foods.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-32 text-center">
                        <div className="flex flex-col items-center gap-4 opacity-20">
                          <Database size={60} className="text-slate-500" />
                          <span className="font-mono text-sm uppercase tracking-[0.4em] text-slate-400">Memory Banks Empty</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    foods.map((f, idx) => {
                      const editable = isToday(f.intakeDate);
                      return (
                        <motion.tr 
                          initial={{ opacity: 0, y: 15 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          transition={{ delay: idx * 0.04 }}
                          key={f.id} 
                          className="bg-slate-900/60 hover:bg-cyan-500/5 transition-all border-l-4 border-transparent hover:border-cyan-500 group"
                        >
                          <td className="px-6 py-6 font-mono text-xs text-slate-400 group-hover:text-cyan-400 transition-colors">
                            {formatDate(f.intakeDate)}
                          </td>
                          <td className="px-6 py-6">
                            <div className="flex flex-col">
                              <span className="text-2xl font-black italic text-amber-400 tracking-tighter">
                                {f.totalCalories || 0}
                              </span>
                              <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest font-bold">Calories Logged</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center font-bold italic">
                            <div className="inline-block bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                                <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">
                                    {f.totalProtein || 0}G Protein
                                </span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center">
                             <div className="flex flex-col items-center">
                                <span className="text-sm font-black text-sky-400 font-mono italic">{f.totalCarbs || 0}G</span>
                                <div className="w-12 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                                    <div className="h-full bg-sky-500" style={{width: `${Math.min(f.totalCarbs/2, 100)}%`}} />
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-6 text-center">
                             <div className="flex flex-col items-center">
                                <span className="text-sm font-black text-rose-400 font-mono italic">{f.totalFats || 0}G</span>
                                <div className="w-12 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                                    <div className="h-full bg-rose-500" style={{width: `${Math.min(f.totalFats/1.5, 100)}%`}} />
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-6 text-right">
                            {editable ? (
                              <div className="flex justify-end gap-5">
                                <motion.button 
                                  whileHover={{ scale: 1.2, color: '#ef4444' }}
                                  onClick={() => handleDelete(f.id)} 
                                  className="text-slate-600 transition-colors"
                                >
                                  <Trash2 size={20} />
                                </motion.button>
                                <ChevronRight size={20} className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0" />
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-2 text-[10px] text-slate-700 italic uppercase font-bold tracking-tighter">
                                <Lock size={12} /> Sync Locked
                              </div>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-12 flex flex-col md:flex-row justify-between items-center py-4 border-t border-white/5 gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-500/60 uppercase tracking-widest font-bold">Database Linked</span>
            </div>
            <span className="text-[10px] font-mono text-cyan-500/30 uppercase tracking-[0.3em]">Sync_ID: 0x44A29B</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest italic">
            Total Logged Quests: <span className="text-cyan-400 font-black">{foods.length} Units</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default FoodHistory;