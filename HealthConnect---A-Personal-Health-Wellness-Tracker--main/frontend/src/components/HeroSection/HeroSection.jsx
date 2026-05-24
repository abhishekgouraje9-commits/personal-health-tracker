import React from "react";
import { useNavigate } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";
import { motion } from "framer-motion";
import { Zap, Shield, Activity, Droplets, Moon, ChevronRight, LayoutGrid } from "lucide-react";

// Images (keeping your existing imports)
import image1 from '../../assets/data-stats-around-person-doing-physical-activity.jpg';
import image2 from '../../assets/front-view-man-tank-top-holding-weights-with-copy-space.jpg';
import image3 from '../../assets/young-sportswomen-resting-dark-studio.jpg';
import image4 from '../../assets/physical-activity-stats-around-person.jpg'; 

const overviewLines = [
  "SYSTEM: INITIALIZING GROWTH PROTOCOLS...",
  "AWAKEN YOUR POTENTIAL—ONE LOG AT A TIME.",
  "TRACK VITAL STATS WITH HUNTER-GRADE PRECISION.",
  "THE ONLY WAY TO SURVIVE IS TO LEVEL UP."
];

const sections = [
  {
    title: "Physical Fortification",
    subtitle: "Quest: Fitness Tracker",
    description:
      "Monitor your daily activity and set high-rank goals. Visualize your progress as the system logs every calorie burned and every step taken. In this world, weakness is a choice.",
    image: image1,
    icon: <Activity className="text-cyan-400" />,
  },
  {
    title: "Biological Analytics",
    subtitle: "System Intelligence",
    image: image4,
    metrics: [
      { stat: "88%", text: "of Hunters achieve S-Rank goals 2× faster." },
      { stat: "67%", text: "boost in Sense stats from hydration sync." },
      { stat: "72%", text: "Mental Stability improvement via sleep logs." },
      { stat: "61%", text: "Reduced fatigue risk during daily missions." },
    ]
  },
  {
    title: "Mana Restoration",
    subtitle: "Quest: Hydration Sync",
    description:
      "Vital fluids are required for MP recovery. The system issues reminders to ensure your biological engine never runs dry. Keep your hydration at S-Rank levels.",
    image: image2,
    icon: <Droplets className="text-blue-400" />,
  },
  {
    title: "Recovery Phase",
    subtitle: "Quest: Deep Sleep Sync",
    description:
      "Even the strongest Monarchs need rest. Analyze sleep cycles and identify disruptions to maximize your recovery efficiency before the next dungeon entry.",
    image: image3,
    icon: <Moon className="text-indigo-400" />,
  },
];

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative pt-20 pb-32 bg-slate-950 overflow-hidden font-mono">
      {/* BACKGROUND DECORATION */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: `linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)`, backgroundSize: '40px 40px' }} 
        />
      </div>

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        
        {/* TYPEWRITER HUD */}
        <div className="w-full flex flex-col items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900/50 border border-cyan-500/30 px-8 py-4 rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.1)]"
          >
            <p className="text-sm md:text-lg lg:text-xl font-black text-cyan-400 text-center italic tracking-tighter">
              <Typewriter
                words={overviewLines}
                loop={true}
                cursor
                cursorStyle="_"
                typeSpeed={50}
                deleteSpeed={30}
                delaySpeed={3000}
              />
            </p>
          </motion.div>
        </div>

        {/* SECTIONS */}
        <div className="space-y-32">
          {sections.map((section, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              key={section.title}
              className={`flex flex-col gap-12 lg:flex-row items-center ${
                idx % 2 === 1 ? "lg:flex-row-reverse" : ""
              }`}
            >
              {/* CONTENT BOX */}
              <div className="flex flex-col lg:w-1/2 space-y-6">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-cyan-500/20 border border-cyan-500/40 rounded-lg">
                      {section.icon || <Shield className="text-cyan-400" size={20} />}
                   </div>
                   <span className="text-xs font-black text-cyan-500/60 uppercase tracking-[0.4em]">
                     {section.subtitle}
                   </span>
                </div>

                <h2 className="text-4xl md:text-5xl font-black italic text-white uppercase tracking-tighter">
                  {section.title}
                </h2>

                {section.description && (
                  <p className="text-slate-400 leading-relaxed text-lg border-l-2 border-slate-800 pl-6 italic">
                    {section.description}
                  </p>
                )}

                {section.metrics && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {section.metrics.map((item, i) => (
                      <div key={i} className="bg-slate-900/80 border border-white/5 p-4 rounded-xl hover:border-cyan-500/30 transition-all">
                        <p className="text-3xl font-black text-cyan-400 italic mb-1">{item.stat}</p>
                        <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest leading-tight">{item.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {!section.metrics && (
                  <button
                    onClick={() => navigate("/login")}
                    className="group flex items-center gap-3 w-fit bg-cyan-600 hover:bg-white text-slate-950 px-8 py-4 rounded-xl font-black italic uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-95"
                  >
                    Enter the Gate <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>

              {/* IMAGE HUD */}
              <div className="lg:w-1/2 relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src={section.image}
                    alt={section.title}
                    className="object-cover w-full h-full grayscale-[50%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                  {/* Holographic Overlay Elements */}
                  <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md border border-cyan-500/30 px-3 py-1 rounded text-[10px] text-cyan-400 font-bold uppercase tracking-widest animate-pulse">
                    Live_Feed_0x{idx}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* FOOTER SYSTEM STATS */}
        <div className="mt-40 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex gap-8 text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em]">
              <span>Latency: 14ms</span>
              <span>Sync: 100%</span>
              <span>Ref: WHO_Foundation</span>
           </div>
           <p className="text-slate-500 text-[10px] uppercase italic">
             "The system has selected you as a Player."
           </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;