import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from "react";
import { Calendar, Search, BrainCircuit, Trash2, Edit3, Save, X, Database, Lock, Zap, MessageSquare, RefreshCw } from "lucide-react";
import { toast, ToastContainer, Slide } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

const moodMap = {
  1: { emoji: "😞", label: "CRITICAL", style: "border-rose-500 text-rose-400 bg-rose-500/10 shadow-[0_0_10px_rgba(244,63,94,0.3)]" },
  2: { emoji: "😕", label: "DEGRADED", style: "border-orange-500 text-orange-400 bg-orange-500/10" },
  3: { emoji: "😐", label: "STABLE", style: "border-slate-500 text-slate-400 bg-slate-500/10" },
  4: { emoji: "🙂", label: "OPTIMAL", style: "border-cyan-500 text-cyan-400 bg-cyan-500/10" },
  5: { emoji: "😄", label: "S-RANK", style: "border-emerald-500 text-emerald-400 bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.3)]" },
};

function MoodHistory() {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);

  const token = localStorage.getItem("token");

  const fetchAllMoods = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/mood`, {
        headers: { Authorization: "Bearer " + token },
      });
      setMoods(res.data);
    } catch {
      toast.error("DATABASE_SYNC_ERROR: UNABLE TO RETRIEVE MENTAL LOGS");
    } finally {
      setLoading(false);
    }
  };

  const fetchByDate = async () => {
    if (!filterDate) return toast.error("Please provide temporal coordinates (date)");
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/mood/byDate?date=${filterDate}`, {
        headers: { Authorization: "Bearer " + token },
      });
      setMoods(res.data);
    } catch {
      toast.error("NO MENTAL FREQUENCY DETECTED ON THIS DATE");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/mood/${id}`, {
        headers: { Authorization: "Bearer " + token },
      });
      setMoods((prev) => prev.filter((m) => m.id !== id));
      toast.success("MENTAL LOG PURGED FROM ARCHIVE");
    } catch {
      toast.error("PURGE_FAILED: AUTHORIZATION REQUIRED");
    }
  };

  const handleSave = async (id) => {
    try {
      await axios.put(`${API_BASE}/mood/${id}`, editData, {
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      });
      toast.success("SYSTEM UPDATE: MENTAL LOG OVERWRITTEN");
      setMoods((prev) => prev.map((m) => (m.id === id ? { ...m, ...editData } : m)));
      setEditId(null);
    } catch {
      toast.error("SYNC_ERROR: UPDATE FAILED");
    }
  };

  return (
    <div className="bg-slate-950 border-2 border-cyan-500/30 p-6 sm:p-8 mt-8 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden max-w-7xl mx-auto">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      {/* NOTES MODAL */}
      <AnimatePresence>
        {showNotesModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border-2 border-cyan-500/50 rounded-2xl p-6 w-full max-w-md"
            >
              <h2 className="text-xl font-black italic text-cyan-400 mb-4 flex items-center gap-2 uppercase tracking-tighter">
                <MessageSquare size={20} /> {isEditingNote ? "Modify Mental Log" : "Mental Archive"}
              </h2>
              {isEditingNote ? (
                <textarea rows="8" className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white focus:border-cyan-500 outline-none resize-none font-mono text-sm"
                  value={modalContent} onChange={(e) => setModalContent(e.target.value)} />
              ) : (
                <p className="text-slate-300 italic text-sm leading-relaxed border-l-2 border-cyan-500/30 pl-4">{modalContent}</p>
              )}
              <div className="mt-6 flex justify-end gap-3">
                {isEditingNote && (
                  <button onClick={() => { setEditData(p => ({...p, notes: modalContent})); setShowNotesModal(false); setIsEditingNote(false); }}
                    className="bg-cyan-600 text-slate-950 px-6 py-2 rounded-lg font-bold hover:bg-white transition-all uppercase text-xs italic">Update</button>
                )}
                <button onClick={() => { setShowNotesModal(false); setIsEditingNote(false); }}
                  className="bg-slate-800 text-slate-400 px-6 py-2 rounded-lg font-bold hover:bg-slate-700 transition-all uppercase text-xs">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FILTER HUD */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/20 rounded-2xl border border-cyan-500/40">
            <BrainCircuit className="text-cyan-400 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-3xl font-black italic text-white uppercase tracking-tighter">Mental Archive</h1>
            <p className="text-[10px] font-mono text-cyan-500/60 tracking-[0.3em] uppercase">Syncing Psychological History...</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-2xl border border-white/5">
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
            className="bg-transparent border-none text-white px-4 py-2 focus:outline-none font-mono text-sm" />
          <button onClick={fetchByDate} className="bg-cyan-600 hover:bg-white text-slate-950 px-6 py-2 rounded-xl transition-all font-black italic uppercase text-xs flex items-center gap-2">
            <Search size={14} /> Seek
          </button>
          <button onClick={fetchAllMoods} className="p-2.5 bg-slate-800 text-cyan-400 rounded-xl border border-white/10 hover:bg-slate-700 transition-all">
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-48 space-y-4">
          <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-cyan-500 font-mono text-[10px] tracking-[0.4em] animate-pulse uppercase">Retrieving Sense Data...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left text-[10px] font-mono text-cyan-500/50 uppercase tracking-[0.2em]">
                <th className="px-6 py-2">Temporal_Code</th>
                <th className="px-6 py-2">Mood_Frequency</th>
                <th className="px-6 py-2">Psychological_Rank</th>
                <th className="px-6 py-2">Mental_Logs</th>
                <th className="px-6 py-2 text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              {moods.map((m, idx) => {
                const editable = new Date(m.entryDate).toDateString() === new Date().toDateString();
                const currentRank = moodMap[editId === m.id ? editData.moodRating : m.moodRating] || moodMap[3];
                return (
                  <motion.tr 
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }}
                    key={m.id} className="bg-slate-900/40 hover:bg-slate-900 transition-all border-l-2 border-cyan-500/30 group"
                  >
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {new Date(m.entryDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      {editId === m.id ? (
                        <input type="number" min="1" max="5" value={editData.moodRating} onChange={(e) => handleChange("moodRating", parseInt(e.target.value))}
                          className="w-16 bg-slate-950 border border-cyan-500/50 rounded text-center text-xs text-white" />
                      ) : (
                        <div className="flex items-center gap-2 text-white font-black italic tracking-tight text-xl">
                          {currentRank.emoji}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded border text-[10px] font-black italic tracking-widest ${currentRank.style}`}>
                          {currentRank.label}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => { setModalContent(editId === m.id ? editData.notes : m.notes || "No log content."); setIsEditingNote(editId === m.id); setShowNotesModal(true); }}
                        className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-cyan-400 transition-colors uppercase italic">
                        <MessageSquare size={14} /> {editId === m.id ? "Edit Log" : "View Log"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editable ? (
                        editId === m.id ? (
                          <div className="flex justify-end gap-3">
                            <button onClick={() => handleSave(m.id)} className="text-emerald-400 hover:text-emerald-300"><Save size={18} /></button>
                            <button onClick={handleCancelEdit} className="text-rose-500 hover:text-rose-400"><X size={18} /></button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                             <button onClick={() => handleEditClick(m)} className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-all hover:text-cyan-400">
                                <Edit3 size={18} />
                             </button>
                             <button onClick={() => handleDelete(m.id)} className="text-rose-600 opacity-0 group-hover:opacity-100 transition-all hover:text-rose-400">
                                <Trash2 size={18} />
                             </button>
                          </div>
                        )
                      ) : (
                        <div className="flex items-center justify-end gap-1 text-[10px] text-slate-700 italic uppercase">
                          <Lock size={12} /> Encrypted
                        </div>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* SYSTEM FOOTER */}
      <div className="mt-8 flex justify-between items-center text-[9px] font-mono text-cyan-500/30 uppercase tracking-[0.3em]">
        <span>Storage_Link: SECURE</span>
        <span>Psychological_Data_Count: {moods.length} Units</span>
      </div>
    </div>
  );
}

export default MoodHistory;