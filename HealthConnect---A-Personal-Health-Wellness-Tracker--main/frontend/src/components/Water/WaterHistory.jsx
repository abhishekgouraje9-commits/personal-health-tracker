import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from 'react';
import { Calendar, Search, Droplets, Trash2, Edit3, Save, X, Database, Lock, Zap, RefreshCw } from 'lucide-react';
import { toast, ToastContainer, Slide } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

function WaterHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});

  const token = localStorage.getItem('token');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/water`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setRecords(res.data);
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
      const res = await axios.get(`${API_BASE}/water/byDate?date=${filterDate}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setRecords(res.data);
    } catch {
      toast.error('RECORD_NOT_FOUND: COORDINATES EMPTY');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/water/${id}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast.success('RECORD PURGED FROM ARCHIVE');
    } catch {
      toast.error('PURGE_FAILED: ACCESS DENIED');
    }
  };

  const handleSave = async (id) => {
    try {
      await axios.put(`${API_BASE}/water/${id}`, editData, {
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' }
      });
      toast.success('SYSTEM UPDATE: VITAL FLUID RECALIBRATED');
      setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, ...editData } : r)));
      setEditId(null);
    } catch {
      toast.error('SYNC_ERROR: UPDATE FAILED');
    }
  };

  const getHydrationRank = (liters) => {
    if (liters >= 3) return { label: "S-RANK", style: "border-cyan-500 text-cyan-400 bg-cyan-500/10 shadow-[0_0_10px_rgba(6,182,212,0.4)]" };
    if (liters >= 2) return { label: "A-RANK", style: "border-sky-500 text-sky-400 bg-sky-500/10" };
    if (liters >= 1) return { label: "B-RANK", style: "border-blue-500 text-blue-400 bg-blue-500/10" };
    return { label: "E-RANK", style: "border-slate-500 text-slate-400 bg-slate-500/10 shadow-[0_0_10px_rgba(255,255,255,0.1)]" };
  };

  const formatDate = (isoDate) => {
    return new Date(isoDate).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: '2-digit'
    });
  };

  const isToday = (isoDate) => {
    return new Date(isoDate).toDateString() === new Date().toDateString();
  };

  useEffect(() => { fetchAll(); }, []);

  return (
    <div className="bg-slate-950 border-2 border-sky-500/30 p-6 sm:p-8 mt-8 rounded-3xl shadow-[0_0_50px_rgba(14,165,233,0.1)] relative overflow-hidden max-w-7xl mx-auto">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
      
      {/* HUD Watermark */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Droplets size={240} className="text-sky-500" />
      </div>

      {/* Temporal Filter HUD */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-sky-500/20 rounded-2xl border border-sky-500/40 shadow-[0_0_15px_rgba(14,165,233,0.3)]">
            <Droplets className="text-sky-400 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-3xl font-black italic text-white uppercase tracking-tighter">Vital Fluid Archive</h1>
            <p className="text-[10px] font-mono text-sky-500/60 tracking-[0.3em] uppercase font-bold">MP Restoration Records</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-2xl border border-white/5">
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
            className="bg-transparent border-none text-white px-4 py-2 focus:outline-none font-mono text-sm" />
          <button onClick={fetchByDate} className="bg-sky-600 hover:bg-sky-500 text-white px-6 py-2 rounded-xl transition-all font-black italic uppercase text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(14,165,233,0.4)]">
            <Search size={14} /> Seek
          </button>
          <button onClick={fetchAll} className="p-2.5 bg-slate-800 text-sky-400 rounded-xl border border-white/10 hover:bg-slate-700 transition-all">
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-48 space-y-4">
          <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-sky-500 font-mono text-[10px] tracking-[0.4em] animate-pulse">DECODING VITAL_LOGS...</p>
        </div>
      ) : (
        <div className="overflow-x-auto relative z-10">
          <table className="w-full min-w-[700px] border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left text-[10px] font-mono text-sky-500/50 uppercase tracking-[0.2em]">
                <th className="px-6 py-2">Temporal_Code</th>
                <th className="px-6 py-2">Restoration_Volume</th>
                <th className="px-6 py-2">Hydration_Rank</th>
                <th className="px-6 py-2 text-right">Access_Control</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {records.map((r, idx) => {
                  const editable = isToday(r.intakeDate);
                  const rank = getHydrationRank(r.amountInLiters);
                  return (
                    <motion.tr 
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }}
                      key={r.id} className="bg-slate-900/40 hover:bg-slate-900 transition-all border-l-2 border-sky-500/30 group"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">
                        {formatDate(r.intakeDate)}
                      </td>
                      <td className="px-6 py-4">
                        {editId === r.id ? (
                          <div className="flex items-center gap-2">
                             <input type="number" step="0.1" value={editData.amountInLiters}
                              onChange={(e) => handleChange(e.target.value)}
                              className="bg-slate-950 border border-sky-500/50 rounded px-3 py-1 text-white w-24 outline-none focus:border-sky-400" />
                             <span className="text-xs text-sky-500 font-bold">LITERS</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-white font-black italic tracking-tight text-lg">
                            <Zap size={16} className="text-sky-400 animate-pulse" />
                            {r.amountInLiters} <span className="text-[10px] text-slate-500 uppercase not-italic">Liters</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded border text-[10px] font-black italic tracking-widest ${rank.style}`}>
                          {rank.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {editable ? (
                          <div className="flex justify-end gap-4">
                            {editId === r.id ? (
                              <>
                                <button onClick={() => handleSave(r.id)} className="text-emerald-400 hover:text-emerald-300 transition-colors"><Save size={20} /></button>
                                <button onClick={handleCancelEdit} className="text-rose-500 hover:text-rose-400 transition-colors"><X size={20} /></button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => handleEditClick(r)} className="text-sky-500 opacity-0 group-hover:opacity-100 transition-all hover:text-sky-400">
                                  <Edit3 size={18} />
                                </button>
                                <button onClick={() => handleDelete(r.id)} className="text-rose-600 opacity-0 group-hover:opacity-100 transition-all hover:text-rose-400">
                                  <Trash2 size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1 text-[10px] text-slate-700 italic uppercase font-bold tracking-tighter">
                            <Lock size={12} /> Encrypted Archive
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

      {/* FOOTER STATUS */}
      <div className="mt-8 flex justify-between items-center text-[9px] font-mono text-sky-500/30 uppercase tracking-[0.3em]">
        <span>Database_Link: SECURE</span>
        <span>Hunter_Units: {records.length} Cycles Detected</span>
      </div>
    </div>
  );
}

export default WaterHistory;