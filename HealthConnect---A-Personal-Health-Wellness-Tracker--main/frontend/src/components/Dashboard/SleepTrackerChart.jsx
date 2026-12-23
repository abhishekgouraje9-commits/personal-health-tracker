import { API_BASE } from "../../api.js";
import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import moment from 'moment';
import axios from 'axios';
import { Moon, Zap, Calendar, Info } from 'lucide-react';
import Loader from '../Loader';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const qualityMap = {
  1: { emoji: '😴', label: 'Very Poor', status: 'CRITICAL' },
  2: { emoji: '😕', label: 'Poor', status: 'LOW' },
  3: { emoji: '😐', label: 'Average', status: 'STABLE' },
  4: { emoji: '🙂', label: 'Good', status: 'OPTIMAL' },
  5: { emoji: '😄', label: 'Excellent', status: 'BUFFED' }
};

const monthMap = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12'
};

function SleepChart({ width = '', marginTop = '', marginLR = '' }) {
  const currentMonthName = new Date().toLocaleString('en-US', { month: 'long' });
  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchSleepData = async () => {
    const year = new Date().getFullYear();
    const monthNum = monthMap[selectedMonth];
    const queryMonth = `${year}-${monthNum}`;

    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/analytics/sleep-summary?month=${queryMonth}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      const responseData = res.data;
      const daysInMonth = moment(queryMonth, 'YYYY-MM').daysInMonth();
      const labels = Array.from({ length: daysInMonth }, (_, i) =>
        moment(`${queryMonth}-${String(i + 1).padStart(2, '0')}`).format('D MMM')
      );

      const hoursMap = {};
      const qualityMapByDate = {};
      responseData.forEach(entry => {
        const date = moment(entry.date).format('D MMM');
        hoursMap[date] = entry.sleepHours;
        qualityMapByDate[date] = entry.qualityRating;
      });

      const data = labels.map(label => hoursMap[label] || 0);
      const qualityData = labels.map(label => qualityMapByDate[label] || null);

      setChartData({
        labels,
        datasets: [{
          label: 'Recovery Time',
          data,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return null;
            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
            gradient.addColorStop(0, '#064e3b'); // Dark Emerald
            gradient.addColorStop(1, '#34d399'); // Bright Emerald
            return gradient;
          },
          borderRadius: 6,
          borderWidth: 1,
          borderColor: 'rgba(52, 211, 153, 0.3)',
          hoverBackgroundColor: '#10b981',
        }],
        meta: qualityData,
        suggestedMax: Math.ceil(Math.max(...data, 8) * 1.2)
      });
    } catch (err) {
      console.error('Error fetching sleep data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSleepData();
  }, [selectedMonth]);

  return (
    <div className={`relative bg-slate-950 border border-emerald-500/30 p-6 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.1)] overflow-hidden ${width} ${marginTop} ${marginLR}`}>
      
      {/* HUD Background Element */}
      <div className="absolute -top-10 -left-10 opacity-5 rotate-12">
        <Moon size={200} className="text-emerald-500" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 relative z-10">
        <div>
          <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter flex items-center gap-3">
            <Zap className="text-emerald-400" size={24} />
            Recovery Log
          </h2>
          <p className="text-[10px] font-mono text-emerald-500/60 tracking-[0.2em] uppercase">
            Subject: {selectedMonth} Status / Unit Recovery
          </p>
        </div>

        <div className="flex items-center gap-3">
            <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 size-4" />
                <select
                className="bg-slate-900 border border-emerald-500/40 text-emerald-100 pl-10 pr-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest focus:ring-2 focus:ring-emerald-500 outline-none transition-all cursor-pointer"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                >
                {Object.keys(monthMap).map(month => (
                    <option key={month} value={month} className="bg-slate-900">{month}</option>
                ))}
                </select>
            </div>
        </div>
      </div>

      <div className="h-[350px] w-full min-w-[600px] relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-emerald-500 font-mono text-[10px] animate-pulse tracking-[0.3em]">CALCULATING RECOVERY...</p>
          </div>
        ) : chartData ? (
          <Bar
            data={chartData}
            options={{
              maintainAspectRatio: false,
              responsive: true,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: 'rgba(2, 6, 23, 0.95)',
                  titleFont: { family: 'monospace', size: 12 },
                  bodyFont: { family: 'monospace', size: 14 },
                  borderColor: '#10b981',
                  borderWidth: 1,
                  padding: 12,
                  displayColors: false,
                  callbacks: {
                    label: function (ctx) {
                      const rating = chartData.meta?.[ctx.dataIndex];
                      const info = qualityMap[rating];
                      return [
                        `TIME: ${ctx.raw} HOURS`,
                        `QUALITY: ${info?.label.toUpperCase() || 'N/A'}`,
                        `STATUS: ${info?.status || 'UNKNOWN'}`
                      ];
                    }
                  }
                }
              },
              scales: {
                x: {
                  grid: { display: false },
                  ticks: { color: 'rgba(52, 211, 153, 0.5)', font: { family: 'monospace', size: 10 } }
                },
                y: {
                  beginAtZero: true,
                  suggestedMax: chartData.suggestedMax,
                  grid: { color: 'rgba(52, 211, 153, 0.05)' },
                  ticks: {
                    color: 'rgba(52, 211, 153, 0.5)',
                    font: { family: 'monospace', size: 10 },
                    callback: (value) => `${value}H`
                  }
                }
              }
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full border border-dashed border-emerald-500/20 rounded-xl">
            <p className="font-mono text-emerald-800 uppercase tracking-widest text-sm">No Recovery Data Logged</p>
          </div>
        )}
      </div>

      {/* Footer Info Area */}
      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-emerald-500/10 pt-4">
        <div className="flex items-center gap-2 text-[9px] font-mono text-emerald-500/40 uppercase">
          <Info size={12} />
          <span>Optimal Recovery Requirement: 8.0H / 24H</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_5px_#10b981]" />
           <span className="text-[9px] font-mono text-emerald-500 tracking-tighter uppercase">Syncing Live Data</span>
        </div>
      </div>
    </div>
  );
}

export default SleepChart;