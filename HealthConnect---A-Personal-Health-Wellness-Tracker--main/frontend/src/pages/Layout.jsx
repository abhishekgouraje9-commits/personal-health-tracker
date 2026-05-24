import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import SideBar from "../components/Sidebar/Sidebar";
import ReminderToast from "../components/ReminderToast";
import { Terminal } from "lucide-react";

function Layout() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const protectedRoutes = [
    "/dashboard", "/userprofile", "/workout", "/progress", "/history",
    "/sleep", "/sleepHistory", "/mood", "/moodHistory", "/water",
    "/waterHistory", "/foodintake", "/foodHistory"
  ];

  const isProtectedRoute = protectedRoutes.includes(location.pathname);

  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
      setTimeout(() => setLoading(false), 1500);
    };

    checkToken();
    window.addEventListener("authChanged", checkToken);
    return () => window.removeEventListener("authChanged", checkToken);
  }, []);

  useEffect(() => {
    if (!loading && isProtectedRoute) {
      const token = localStorage.getItem("token");
      if (!token) navigate("/login");
    }
  }, [loading, location.pathname, navigate, isProtectedRoute]);

  const handleLoginToggle = () => {
    if (isAuthenticated) {
      localStorage.clear();
      window.dispatchEvent(new Event("authChanged"));
      setIsAuthenticated(false);
      navigate("/");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30 flex flex-col font-mono relative overflow-x-hidden">
      
      {/* 1. GLOBAL SYSTEM BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: `linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)`, backgroundSize: '50px 50px' }} 
        />
      </div>

      {/* 2. LOADING OVERLAY */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col items-center justify-center"
          >
            <div className="relative mb-6">
              <div className="w-24 h-24 border-2 border-cyan-500/20 rounded-full animate-ping" />
              <Terminal className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400 animate-pulse" size={48} />
            </div>
            <div className="text-center">
              <h2 className="text-cyan-400 font-black italic tracking-[0.5em] uppercase text-2xl mb-2">The System</h2>
              <p className="text-slate-500 text-xs uppercase tracking-[0.3em] animate-pulse font-bold">Synchronizing Vital Links...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. MAIN UI */}
      {!loading && (
        <>
          <Header
            isAuthenticated={isAuthenticated}
            handleLoginToggle={handleLoginToggle}
          />

          {/* SIDEBAR */}
          {isAuthenticated && isProtectedRoute && <SideBar />}

          {/* MAIN VIEWPORT - FIXED: Added pt-20 to prevent going under header */}
          <motion.main 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex-1 relative z-10 w-full pt-20" 
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </motion.main>

          {/* QUEST NOTIFICATIONS */}
          {isAuthenticated && isProtectedRoute && <ReminderToast />}

          <Footer />
        </>
      )}
    </div>
  );
}

export default Layout;