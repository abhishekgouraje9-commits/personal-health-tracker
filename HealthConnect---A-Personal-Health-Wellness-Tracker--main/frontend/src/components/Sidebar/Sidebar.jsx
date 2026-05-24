import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Dumbbell, Home, BarChart2, Clock, User, Smile, 
  BedDouble, BookText, HeartPulse, Droplets, History, 
  Utensils, X, LayoutGrid, LogOut, ClipboardList 
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/dashboard", icon: <Home /> },
  { name: "Profile", path: "/userprofile", icon: <User /> },
  { name: "Progress", path: "/progress", icon: <BarChart2 /> },
  { name: "Workout", path: "/workout", icon: <Dumbbell /> },
  { name: "History", path: "/history", icon: <BookText /> },
  { name: "Sleep", path: "/sleep", icon: <BedDouble /> },
  { name: "Log", path: "/sleepHistory", icon: <Clock /> },
  { name: "Water", path: "/water", icon: <Droplets /> },
  { name: "Stats", path: "/waterHistory", icon: <History /> },
  { name: "Mood", path: "/mood", icon: <Smile /> },
  { name: "Health", path: "/moodHistory", icon: <HeartPulse /> },
  { name: "Food", path: "/foodintake", icon: <Utensils /> },
  // ✅ ADDED FOOD HISTORY LINK
  { name: "Nutrients", path: "/FoodHistory", icon: <ClipboardList /> }, 
];

function SideBar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogOut = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("authChanged"));
    navigate("/");
    setIsOpen(false);
  };

  // Increased radius slightly to accommodate the 13th link
  const radius = 250; 

  return (
    <>
      {/* 1. TOP-RIGHT TRIGGER BUTTON */}
      <div className="fixed top-20 right-8 z-[100]">
        <motion.button
          whileHover={{ scale: 1.1, boxShadow: "0px 0px 20px rgba(34, 211, 238, 0.9)" }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gray-900/90 border-2 border-cyan-500 rounded-lg flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/20 backdrop-blur-sm"
        >
          <LayoutGrid size={28} />
        </motion.button>
      </div>

      {/* 2. FULL SCREEN CENTERED MENU */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden">
            {/* Cinematic Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-xl"
            />

            {/* The "System" Circle Container */}
            <div className="relative flex items-center justify-center">
              
              {/* Close Button in the very center */}
              <motion.button
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                onClick={() => setIsOpen(false)}
                className="z-50 w-20 h-20 bg-red-600 border-4 border-red-400 rounded-full flex items-center justify-center text-white shadow-[0_0_40px_rgba(239,68,68,0.6)] hover:bg-red-500 transition-colors"
              >
                <X size={40} />
              </motion.button>

              {/* Decorative Pulsing Ring */}
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.2, opacity: 0.1 }}
                transition={{ repeat: Infinity, duration: 3, repeatType: "reverse" }}
                className="absolute w-[500px] h-[500px] border-2 border-cyan-500 rounded-full pointer-events-none"
              />

              {/* Mapping icons in a circle around the center */}
              {links.map((link, index) => {
                const angle = (index / links.length) * (2 * Math.PI) - Math.PI / 2;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;

                return (
                  <motion.div
                    key={link.path}
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                    animate={{ x, y, opacity: 1, scale: 1 }}
                    exit={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                    transition={{ 
                        type: "spring", 
                        stiffness: 120, 
                        damping: 14, 
                        delay: index * 0.03 
                    }}
                    className="absolute"
                  >
                    <NavLink
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) => `
                        group flex flex-col items-center justify-center w-20 h-20 rounded-2xl border-2 transition-all duration-300
                        ${isActive 
                            ? "bg-cyan-500 border-white text-white shadow-[0_0_30px_rgba(34,211,238,0.8)] scale-110" 
                            : "bg-gray-900/60 border-cyan-500/40 text-cyan-400 hover:border-cyan-300 hover:text-cyan-200 hover:bg-gray-800"
                        }
                      `}
                    >
                      <div className="mb-1">{React.cloneElement(link.icon, { size: 26 })}</div>
                      <span className="text-[9px] font-black uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {link.name}
                      </span>
                    </NavLink>
                  </motion.div>
                );
              })}

              {/* Logout Button at bottom */}
              <motion.button
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: radius + 110 }}
                exit={{ opacity: 0, y: 50 }}
                onClick={handleLogOut}
                className="absolute flex items-center justify-center gap-2 px-6 py-2 bg-red-950/30 border border-red-500/50 text-red-500 rounded-full hover:bg-red-600 hover:text-white transition-all font-black uppercase text-[10px] tracking-widest"
              >
                <LogOut size={14} /> System Logout
              </motion.button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default SideBar;