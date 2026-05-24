import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

function DoughnutChart() {
  const [piChartData, setPiChartData] = useState(null);
  const [totalProgress, setTotalProgress] = useState(0);

  useEffect(() => {
    // Simulated Progress Data
    const dummyData = {
      calories: 65,
      steps: 80,
      workoutTime: 45,
    };

    const avg = Math.round((dummyData.calories + dummyData.steps + dummyData.workoutTime) / 3);
    setTotalProgress(avg);

    const chartData = {
      labels: ['FORCE (CAL)', 'AGILITY (STEPS)', 'VITALITY (TIME)'],
      datasets: [
        {
          data: [dummyData.calories, dummyData.steps, dummyData.workoutTime],
          backgroundColor: [
            'rgba(244, 63, 94, 0.8)', // Rose Neon
            'rgba(6, 182, 212, 0.8)', // Cyan Neon
            'rgba(234, 179, 8, 0.8)',  // Gold Neon
          ],
          borderColor: [
            '#f43f5e',
            '#06b6d4',
            '#eab308',
          ],
          borderWidth: 2,
          hoverOffset: 20,
          cutout: '75%', // Makes the hole bigger for the central text
        },
      ],
    };

    setPiChartData(chartData);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-slate-950/90 border border-cyan-500/30 p-8 rounded-3xl shadow-[0_0_40px_rgba(6,182,212,0.15)] backdrop-blur-xl"
    >
      {/* Decorative Scan Line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_#22d3ee]" />

      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-black italic text-white tracking-tighter uppercase flex items-center gap-2">
            <Cpu className="text-cyan-400 animate-pulse" size={20} />
            Resource Allocation
          </h2>
          <p className="text-[10px] font-mono text-cyan-500/50 tracking-[0.3em]">UNIT_TYPE: S-RANK HUNTER</p>
        </div>
        <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
          <ShieldCheck className="text-cyan-400" size={18} />
        </div>
      </div>

      <div className="relative h-64 flex items-center justify-center">
        {piChartData ? (
          <>
            {/* The Chart */}
            <motion.div 
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="w-full h-full"
            >
              <Doughnut 
                data={piChartData} 
                options={{
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        font: { family: 'monospace', size: 10 },
                        padding: 20,
                        usePointStyle: true,
                      }
                    },
                    tooltip: {
                      backgroundColor: '#0f172a',
                      titleFont: { family: 'monospace' },
                      bodyFont: { family: 'monospace' },
                      borderColor: '#06b6d4',
                      borderWidth: 1,
                    }
                  },
                  maintainAspectRatio: false
                }} 
              />
            </motion.div>

            {/* Central Info Hub */}
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest">Total Sync</span>
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-4xl font-black text-white italic"
                >
                  {totalProgress}%
                </motion.span>
                <div className="w-12 h-1 bg-cyan-500/30 rounded-full overflow-hidden mt-1">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${totalProgress}%` }}
                    transition={{ delay: 1.2, duration: 1 }}
                    className="h-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                   />
                </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-2 border-t-cyan-500 border-cyan-500/20 rounded-full animate-spin" />
            <p className="text-cyan-500 font-mono text-xs animate-pulse uppercase tracking-[0.4em]">Initializing Core...</p>
          </div>
        )}
      </div>

      {/* Footer Metrics */}
      <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
        <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 font-mono uppercase">System Integrity</span>
            <span className="text-xs font-bold text-emerald-400 uppercase">Stable</span>
        </div>
        <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-500 font-mono uppercase">Sync Date</span>
            <span className="text-xs font-bold text-slate-300">2026.04.13</span>
        </div>
      </div>
    </motion.div>
  );
}

export default DoughnutChart;