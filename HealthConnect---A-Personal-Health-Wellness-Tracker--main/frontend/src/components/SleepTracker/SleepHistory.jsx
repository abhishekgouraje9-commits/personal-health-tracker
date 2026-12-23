import { API_BASE } from "../../api.js";
import React, { useState, useEffect } from "react";
import { Calendar, Search, Moon, Clock, ShieldCheck, Zap, Lock, Edit3, Save, X, MessageSquare } from "lucide-react";
import { toast, ToastContainer, Slide } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

function SleepHistory() {
  const [sleeps, setSleeps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);

  const token = localStorage.getItem("token");

  const fetchAllSleeps = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/sleep`, {
        headers: { Authorization: "Bearer " + token },
      });
      setSleeps(res.data);
    } catch {
      toast.error("DATABASE_SYNC_ERROR: RECOVERY LOGS UNREACHABLE");
    } finally {
      setLoading(false);
    }
  };

  const fetchByDate = async () => {
    if (!filterDate) return toast.error("Select Temporal Coordinates (Date)");
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/sleep/byDate?date=${filterDate}`, {
        headers: { Authorization: "Bearer " + token },
      });
      setSleeps(res.data);
    } catch {
      toast.error("NO RECORD DETECTED AT SELECTED COORDINATES");
    } finally {
      setLoading(false);
    }
  };

  const calculateSleepHours = (start, end) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    return (diff / 60).toFixed(1);
  };

  const handleSave = async (id) => {
    const updatedSleepHours = calculateSleepHours(editData.sleepStartTime, editData.sleepEndTime);
    const updatedEntry = { ...editData, sleepHours: updatedSleepHours };

    try {
      await axios.put(`${API_BASE}/sleep/${id}`, updatedEntry, {
        headers: { Authorization: "Bearer " + token },
      });
      setSleeps((p) => p.map((s) => (s.id === id ? { ...s, ...updatedEntry } : s)));
      toast.success("SYSTEM UPDATE: RECOVERY LOG MODIFIED");
      setEditId(null);
    } catch {
      toast.error("OVERWRITE_FAILED: SYNC ERROR");
    }
  };

  const getRatingBadge = (rating) => {
    const styles = {
      5: "border-indigo-500 text-indigo-400 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.3)]",
      4: "border-cyan-500 text-cyan-400 bg-cyan-500/10",
      3: "border-emerald-500 text-emerald-400 bg-emerald-500/10",
      2: "border-amber-500 text-amber-400 bg-amber-500/10",
      1: "border-rose-500 text-rose-400 bg-rose-500/10 shadow-[0_0_10px_rgba(244,63,94,0.3)]",
    };
    const labels = { 5: "S-RANK", 4: "A-RANK", 3: "B-RANK", 2: "C-RANK", 1: "E-RANK" };
    return (
      <span className={`px-2 py-1 rounded border text-[10px] font-black italic tracking-widest ${styles[rating] || styles[3]}`}>
        {labels[rating] || "UNKNOWN"}
      </span>
    );
  };

  useEffect(() => { fetchAllSleeps(); }, []);

  return (
    <div className="bg-slate-950 border-2 border-indigo-500/30 p-6 sm:p-8 mt-8 rounded-3xl shadow-[0_0_40px_rgba(99,102,241,0.15)] max-w-7xl mx-auto relative overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />

      {/* NOTES MODAL */}
      <AnimatePresence>
        {showNotesModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border-2 border-indigo-500/50 rounded-2xl p-6 w-full max-w-md shadow-[0_0_30px_rgba(99,102,241,0.3)]"
            >
              <h2 className="text-xl font-black italic text-indigo-400 mb-4 flex items-center gap-2 uppercase tracking-tighter">
                <MessageSquare size={20} /> {isEditingNote ? "Modify Mental Log" : "Mental Log Archive"}
              </h2>
              {isEditingNote ? (
                <textarea rows="6" className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white focus:border-indigo-500 outline-none resize-none font-mono text-sm"
                  value={modalContent} onChange={(e) => setModalContent(e.target.value)} />
              ) : (
                <p className="text-slate-300 italic text-sm leading-relaxed border-l-2 border-indigo-500/30 pl-4">{modalContent}</p>
              )}
              <div className="mt-6 flex justify-end gap-3">
                {isEditingNote && (
                  <button onClick={() => { setEditData(p => ({...p, notes: modalContent})); setShowNotesModal(false); setIsEditingNote(false); }}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-500 transition-all uppercase text-xs">Update</button>
                )}
                <button onClick={() => { setShowNotesModal(false); setIsEditingNote(false); }}
                  className="bg-slate-800 text-slate-400 px-6 py-2 rounded-lg font-bold hover:bg-slate-700 transition-all uppercase text-xs">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FILTER HUD */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/40">
            <Moon className="text-indigo-400 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-3xl font-black italic text-white uppercase tracking-tighter">Recovery Archive</h1>
            <p className="text-[10px] font-mono text-indigo-500/60 tracking-[0.3em] uppercase">Syncing Vitality Logs...</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-2xl border border-white/5">
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
            className="bg-transparent border-none text-white px-4 py-2 focus:outline-none font-mono text-sm" />
          <button onClick={fetchByDate} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl transition-all font-black italic uppercase text-xs flex items-center gap-2">
            <Search size={14} /> Seek
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-48 space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-indigo-500 font-mono text-[10px] tracking-[0.4em] animate-pulse">DECODING MANA_LOGS...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left text-[10px] font-mono text-indigo-500/50 uppercase tracking-[0.2em]">
                <th className="px-6 py-2">Temporal_Code</th>
                <th className="px-6 py-2">Rest_Phase</th>
                <th className="px-6 py-2">Duration</th>
                <th className="px-6 py-2">Sync_Quality</th>
                <th className="px-6 py-2">Mental_Logs</th>
                <th className="px-6 py-2 text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              {sleeps.map((s, idx) => {
                const editable = new Date(s.sleepDate).toDateString() === new Date().toDateString();
                const isEditing = editId === s.id;
                return (
                  <motion.tr 
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }}
                    key={s.id} className="bg-slate-900/40 hover:bg-slate-900 transition-all border-l-2 border-indigo-500/30 group"
                  >
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {new Date(s.sleepDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <div className="flex gap-1">
                          <input type="time" value={editData.sleepStartTime} onChange={(e) => handleChange("sleepStartTime", e.target.value)} className="bg-slate-950 border border-indigo-500/50 rounded px-1 text-[10px] text-white" />
                          <span className="text-slate-500">-</span>
                          <input type="time" value={editData.sleepEndTime} onChange={(e) => handleChange("sleepEndTime", e.target.value)} className="bg-slate-950 border border-indigo-500/50 rounded px-1 text-[10px] text-white" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-white font-bold text-xs italic tracking-tight">
                          <Clock size={12} className="text-indigo-500" />
                          {s.sleepStartTime.slice(0, 5)} <span className="text-slate-600">→</span> {s.sleepEndTime.slice(0, 5)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black italic text-indigo-400">
                          {isEditing ? calculateSleepHours(editData.sleepStartTime, editData.sleepEndTime) : s.sleepHours}H
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input type="number" min="1" max="5" value={editData.qualityRating} onChange={(e) => handleChange("qualityRating", e.target.value)}
                          className="w-12 bg-slate-950 border border-indigo-500/50 rounded text-center text-xs text-white" />
                      ) : getRatingBadge(s.qualityRating)}
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => { setModalContent(isEditing ? editData.notes : s.notes || "No log content."); setIsEditingNote(isEditing); setShowNotesModal(true); }}
                        className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-indigo-400 transition-colors uppercase italic">
                        <MessageSquare size={14} /> {isEditing ? "Edit log" : "View log"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editable ? (
                        isEditing ? (
                          <div className="flex justify-end gap-3">
                            <button onClick={() => handleSave(s.id)} className="text-emerald-400 hover:text-emerald-300"><Save size={18} /></button>
                            <button onClick={handleCancelEdit} className="text-rose-500 hover:text-rose-400"><X size={18} /></button>
                          </div>
                        ) : (
                          <button onClick={() => handleEditClick(s)} className="text-indigo-500 opacity-0 group-hover:opacity-100 transition-all hover:text-indigo-400">
                            <Edit3 size={18} />
                          </button>
                        )
                      ) : (
                        <div className="flex items-center justify-end gap-1 text-[10px] text-slate-700 italic uppercase">
                          <Lock size={10} /> Archived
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

      {/* FOOTER STATUS */}
      <div className="mt-8 flex justify-between items-center text-[9px] font-mono text-indigo-500/30 uppercase tracking-[0.3em]">
        <span>Storage_Link: Encrypted</span>
        <span>Hunter_Logs: {sleeps.length} Units Detected</span>
      </div>
    </div>
  );
}

export default SleepHistory;