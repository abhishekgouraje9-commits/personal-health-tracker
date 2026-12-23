import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { Calendar, Search, Trash2, Edit3, Save, X, Database, Lock, Zap } from 'lucide-react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

function WorkoutHistory() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});

  const fetchAllActivities = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE}/activity`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setWorkouts(res.data);
    } catch {
      toast.error('DATABASE_SYNC_ERROR: UNABLE TO RETRIEVE LOGS');
    } finally {
      setLoading(false);
    }
  };

  const fetchByDate = async () => {
    if (!filterDate) return toast.error('Temporal filter: Select a date');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE}/activity/byDate?date=${filterDate}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setWorkouts(res.data);
    } catch {
      toast.error('RECORD_NOT_FOUND: DATE OUTSIDE OF GROWTH PARAMETERS');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/activity/${id}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
      toast.success('RECORD DELETED FROM ARCHIVE');
    } catch {
      toast.error('DELETE_AUTH_FAILED');
    }
  };

  const handleSave = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_BASE}/activity/${id}`, editData, {
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' }
      });
      toast.success('SYSTEM UPDATE: RECORD OVERWRITTEN');
      setWorkouts((prev) => prev.map((w) => (w.id === id ? { ...w, ...editData } : w)));
      setEditId(null);
    } catch {
      toast.error('UPDATE_ERROR: SYNC FAILED');
    }
  };

  const formatDate = (isoDate) => {
    return new Date(isoDate).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: '2-digit'
    });
  };

  const isToday = (isoDate) => {
    const today = new Date().toISOString().split('T')[0];
    const target = new Date(isoDate).toISOString().split('T')[0];
    return today === target;
  };

  useEffect(() => { fetchAllActivities(); }, []);

  return (
    <div className="bg-slate-950 border-2 border-cyan-500/20 p-8 mt-8 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
      
      {/* HUD Background Watermark */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Database size={200} className="text-cyan-500" />
      </div>

      {/* Temporal Filter HUD */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="flex items-center gap-4">
            <div className="bg-cyan-500/10 p-3 rounded-xl border border-cyan-500/30">
                <Calendar className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
                <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter">Growth Archive</h2>
                <p className="text-[10px] font-mono text-cyan-500/50 tracking-widest uppercase">Filter by Temporal Coordinates</p>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-slate-900 border border-cyan-500/30 rounded-xl px-4 py-2.5 text-white focus:border-cyan-400 outline-none text-sm transition-all font-mono"
            />
            <button
            onClick={fetchByDate}
            className="flex items-center gap-2 px-6 py-2.5 bg-cyan-600 text-slate-950 rounded-xl font-black italic uppercase text-xs hover:bg-white transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
            <Search size={16} /> Search
            </button>
            <button onClick={fetchAllActivities} className="p-2.5 bg-slate-800 text-cyan-400 rounded-xl border border-cyan-500/20 hover:bg-slate-700 transition-all">
                <Zap size={18} />
            </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-48 space-y-4">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-cyan-500 font-mono text-[10px] animate-pulse tracking-widest">DECODING LOGS...</p>
        </div>
      ) : (
        <div className="overflow-x-auto relative z-10">
          <table className="w-full min-w-[700px] border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left text-[10px] font-mono text-cyan-500/50 uppercase tracking-[0.2em]">
                <th className="px-6 py-2">Date Code</th>
                <th className="px-6 py-2">Activity Type</th>
                <th className="px-6 py-2 text-center">Duration</th>
                <th className="px-6 py-2 text-center">Energy</th>
                <th className="px-6 py-2 text-center">Agility</th>
                <th className="px-6 py-2 text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {workouts.map((w, index) => {
                  const editable = isToday(w.activityDate);
                  return (
                    <motion.tr
                      key={w.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-slate-900/40 hover:bg-slate-900 transition-colors border-l-2 border-cyan-500/30 group"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{formatDate(w.activityDate)}</td>
                      <td className="px-6 py-4 font-bold text-white italic uppercase tracking-tighter">
                        {editId === w.id ? (
                          <input
                            className="bg-slate-950 border border-cyan-400 text-white px-2 py-1 rounded"
                            value={editData.workoutType}
                            onChange={(e) => setEditData({...editData, workoutType: e.target.value})}
                          />
                        ) : w.workoutType}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-cyan-400 text-xs">
                        {editId === w.id ? (
                          <input
                            type="number"
                            className="bg-slate-950 border border-cyan-400 w-16 px-1 rounded"
                            value={editData.durationMinutes}
                            onChange={(e) => setEditData({...editData, durationMinutes: e.target.value})}
                          />
                        ) : `${w.durationMinutes}m`}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-rose-500/10 text-rose-400 px-3 py-1 rounded-full text-[10px] font-black border border-rose-500/20 uppercase tracking-tighter">
                            {w.caloriesBurned} KCAL
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black border border-emerald-500/20 uppercase tracking-tighter">
                            {w.stepsTaken} STEPS
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {editable ? (
                          <div className="flex justify-end gap-3">
                            {editId === w.id ? (
                              <>
                                <button onClick={() => handleSave(w.id)} className="text-emerald-400 hover:text-white"><Save size={18} /></button>
                                <button onClick={() => setEditId(null)} className="text-slate-500"><X size={18} /></button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => { setEditId(w.id); setEditData(w); }} className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"><Edit3 size={18} /></button>
                                <button onClick={() => handleDelete(w.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18} /></button>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="flex justify-end text-slate-700 italic text-[10px] uppercase gap-1 items-center">
                            <Lock size={12} /> Archived
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* System Footer Status */}
      <div className="mt-8 flex justify-between items-center text-[9px] font-mono text-cyan-500/30 uppercase tracking-[0.3em]">
        <span>Storage Link: SECURE</span>
        <span>Total Records Synced: {workouts.length}</span>
      </div>
    </div>
  );
}

export default WorkoutHistory;