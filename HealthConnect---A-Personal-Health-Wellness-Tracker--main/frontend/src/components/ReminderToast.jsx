import { useEffect } from "react";
import { toast, ToastContainer, Slide } from "react-toastify";
import { Zap, Droplets, Activity, Moon, Smile, BellRing } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const ReminderToast = () => {
  useEffect(() => {
    console.log("⚡ System Notification Service: ONLINE");

    const checkSystemQuests = () => {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();

      // Active Hours: 09:00 to 21:00
      const withinActiveHours = hour >= 9 && hour <= 21;

      if (withinActiveHours && minute === 0) {
        const questKey = `daily-quest-${hour}-${now.toDateString()}`;

        // Check if this hourly quest was already issued
        if (!localStorage.getItem(questKey)) {
          
          // 1. Every Hour: Hydration Quest
          issueQuest(
            "DAILY QUEST: HYDRATION",
            "Consume vital fluids to maintain MP levels.",
            <Droplets className="text-cyan-400" />,
            `water-${hour}`
          );

          // 2. 7 PM: Mental Stability Check
          if (hour === 19) {
            issueQuest(
              "URGENT: SENSE CALIBRATION",
              "Log emotional frequency to prevent mental fatigue.",
              <Smile className="text-emerald-400" />,
              "mood-quest"
            );
          }

          // 3. 8 PM: Physical Fortification
          if (hour === 20) {
            issueQuest(
              "DAILY QUEST: FORGING",
              "Log today's physical activity to increase Strength.",
              <Activity className="text-rose-500" />,
              "activity-quest"
            );
          }

          // 4. 9 PM: Recovery Sequence
          if (hour === 21) {
            issueQuest(
              "NOTICE: RECOVERY PHASE",
              "Prepare for sleep cycle sync. Log sleep parameters.",
              <Moon className="text-indigo-400" />,
              "sleep-quest"
            );
          }

          localStorage.setItem(questKey, "true");
          
          // Cleanup old keys from previous days to keep storage clean
          cleanupOldLogs();
        }
      }
    };

    const issueQuest = (title, desc, icon, id) => {
      toast.info(
        <div className="flex flex-col gap-1 font-mono">
          <div className="flex items-center gap-2 border-b border-white/10 pb-1">
            <span className="animate-pulse">{icon}</span>
            <span className="font-black italic text-xs tracking-tighter text-white">
              {title}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight uppercase mt-1">
            {desc}
          </p>
        </div>,
        {
          toastId: id,
          icon: false, // Using custom icon inside content
        }
      );
      
      // Optional: Play System Sound (Notification sound from Solo Leveling)
      // const audio = new Audio('/quest-notification.mp3');
      // audio.play().catch(() => {}); 
    };

    const cleanupOldLogs = () => {
        // Simple logic to clear localStorage of old reminder keys
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('daily-quest-') && !key.endsWith(new Date().toDateString())) {
                localStorage.removeItem(key);
            }
        });
    };

    const interval = setInterval(checkSystemQuests, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <ToastContainer
      position="top-right"
      autoClose={6000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="dark"
      transition={Slide}
      className="system-toast-container"
      toastStyle={{
        backgroundColor: "rgba(2, 6, 23, 0.9)", // slate-950
        border: "1px solid rgba(6, 182, 212, 0.3)", // cyan-500/30
        borderRadius: "12px",
        backdropFilter: "blur(8px)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}
    />
  );
};

export default ReminderToast;