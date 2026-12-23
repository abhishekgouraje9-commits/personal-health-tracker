import { API_BASE } from "../../api.js";
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserCircle2, Menu, X, Download, LogOut, LayoutDashboard, Zap, ShieldCheck, Activity, Trophy } from "lucide-react";
import { toast, ToastContainer, Slide } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import 'react-toastify/dist/ReactToastify.css';

const Header = ({ isAuthenticated, handleLoginToggle }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const [userData, setUserData] = useState({ name: "User", level: 1 }); // Local state for synced name
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // 1. SYSTEM SYNC: Fetch real name and level from Backend
  useEffect(() => {
    const fetchHunterData = async () => {
      if (isAuthenticated) {
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get(`${API_BASE}/user/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUserData({
            name: response.data.name,
            level: response.data.level
          });
        } catch (error) {
          console.error("System Sync Failed:", error);
        }
      }
    };

    fetchHunterData();
    // Re-fetch when auth status changes
  }, [isAuthenticated]);

  // 2. SYSTEM CLOCK
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    handleLoginToggle();
    setDropdownOpen(false);
    setMenuOpen(false);
    localStorage.clear();
    sessionStorage.clear();
    toast.success("SYSTEM: SESSION TERMINATED");
    navigate("/");
  };

  const handleExport = async () => {
    toast.info("SYSTEM: INITIALIZING DATA EXTRACTION...");
    try {
      const response = await fetch(`${API_BASE}/export/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (!response.ok) throw new Error('Extraction failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Hunter_${userData.name}_Log.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("SYSTEM: DATA EXPORTED");
    } catch (error) {
      toast.error("SYSTEM_ERROR: EXTRACTION FAILED");
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-slate-950/90 backdrop-blur-xl border-b border-cyan-500/20 w-full z-[1000] fixed top-0 left-0">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between py-3 px-4 md:px-10">
        
        {/* LOGO AREA */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate(isAuthenticated ? "/dashboard" : "/")}
            className="group relative flex items-center gap-2"
          >
            <div className="bg-cyan-500 p-1.5 rounded-lg shadow-[0_0_20px_#06b6d4] group-hover:rotate-12 transition-transform">
              <Zap className="text-slate-950 fill-slate-950" size={20} />
            </div>
            <span className="text-xl font-black italic text-white tracking-tighter uppercase group-hover:text-cyan-400 transition-colors">
              The <span className="text-cyan-500">System</span>
            </span>
          </button>

          {/* System Status Display */}
          <div className="hidden lg:flex items-center gap-4 border-l border-white/10 pl-6 h-8 text-[10px] font-mono font-bold">
            <div className="flex items-center gap-2 text-emerald-400">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              ONLINE
            </div>
            <div className="text-slate-500 tracking-widest uppercase">
              VERSION: 1.2.4-S
            </div>
          </div>
        </div>

        {/* CENTER INFO - SYSTEM CLOCK */}
        <div className="hidden md:flex flex-col items-center">
          <span className="text-[10px] font-mono text-cyan-500/50 uppercase tracking-[0.3em] font-bold">Local Time</span>
          <span className="text-sm font-black text-white italic tracking-widest">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="relative flex items-center gap-4" ref={dropdownRef}>
              
              {/* Hunter Profile HUD */}
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 p-1.5 px-3 rounded-xl bg-slate-900 border border-white/5 hover:border-cyan-500/50 transition-all group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-[9px] font-mono text-slate-500 uppercase leading-none mb-1 flex items-center justify-end gap-1">
                    <Trophy size={8} /> LVL {userData.level}
                  </p>
                  <p className="text-xs font-black text-white italic uppercase tracking-tighter group-hover:text-cyan-400 transition-colors">
                    {userData.name}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center group-hover:bg-cyan-500/20 transition-all shadow-[inset_0_0_10px_rgba(6,182,212,0.1)]">
                  <UserCircle2 className="text-cyan-400" size={24} />
                </div>
              </button>

              {/* Desktop Dropdown */}
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-3 w-64 bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2 z-[1000] backdrop-blur-2xl"
                  >
                    <div className="px-4 py-3 border-b border-white/5 mb-2">
                      <p className="text-[10px] font-mono text-cyan-500/50 uppercase tracking-widest font-bold">User Protocol</p>
                      <p className="text-white font-black italic text-sm mt-1">{userData.name.toUpperCase()}</p>
                    </div>
                    
                    <DropdownItem 
                      icon={<LayoutDashboard size={16}/>} 
                      label="Status Window" 
                      onClick={() => {navigate("/dashboard"); setDropdownOpen(false);}} 
                    />
                    <DropdownItem 
                      icon={<Download size={16} className="text-emerald-400"/>} 
                      label="Extract Records" 
                      onClick={handleExport} 
                    />
                    
                    <div className="my-2 border-t border-white/5" />
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 text-[11px] font-black text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all uppercase italic tracking-[0.2em]"
                    >
                      <LogOut size={16} /> Terminate Sync
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={handleLoginToggle}
              className="group relative px-8 py-2 bg-cyan-600 text-slate-950 font-black italic uppercase tracking-tighter text-sm rounded-lg overflow-hidden hover:bg-white transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95"
            >
              <span className="relative z-10">Sync Login</span>
              <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          )}

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 text-cyan-500 hover:bg-cyan-500/10 rounded-lg"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-slate-950 border-t border-cyan-500/10"
          >
            <div className="p-6 space-y-4">
              {isAuthenticated && (
                <div className="flex items-center gap-4 p-4 bg-slate-900 rounded-2xl border border-cyan-500/20 mb-4 shadow-inner">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30">
                    <UserCircle2 className="text-cyan-400" size={32} />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-cyan-500/60 uppercase font-bold tracking-widest leading-none mb-1">LVL {userData.level} USER</p>
                    <p className="text-xl font-black text-white italic uppercase tracking-tighter">{userData.name}</p>
                  </div>
                </div>
              )}
              
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 text-slate-200 hover:text-cyan-400 font-black uppercase italic tracking-widest text-sm py-3 transition-colors border-b border-white/5">
                <Activity size={18} className="text-cyan-500" /> Current Quest
              </Link>

              <div className="pt-4 space-y-3">
                {isAuthenticated ? (
                  <>
                    <button onClick={handleExport} className="flex items-center justify-center gap-2 w-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 py-4 rounded-xl font-black italic uppercase tracking-widest text-xs">
                      <Download size={18} /> Extract Logs
                    </button>
                    <button onClick={handleLogout} className="flex items-center justify-center gap-2 w-full bg-rose-600 text-white py-4 rounded-xl font-black italic uppercase tracking-widest text-xs">
                      <LogOut size={18} /> Terminate
                    </button>
                  </>
                ) : (
                  <button onClick={handleLoginToggle} className="w-full bg-cyan-600 text-slate-950 py-4 rounded-xl font-black italic uppercase tracking-widest">
                    User Login
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer position="top-right" autoClose={3000} transition={Slide} theme="dark" />
    </nav>
  );
};

// Dropdown Button Helper
const DropdownItem = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 w-full px-4 py-3 text-[11px] font-bold text-slate-400 hover:text-cyan-400 hover:bg-white/5 rounded-xl transition-all uppercase tracking-widest group"
  >
    <span className="group-hover:scale-110 transition-transform">{icon}</span>
    {label}
  </button>
);

export default Header;