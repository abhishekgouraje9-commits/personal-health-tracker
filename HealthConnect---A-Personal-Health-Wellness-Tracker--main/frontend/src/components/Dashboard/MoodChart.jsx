import { API_BASE } from "../../api.js";
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler // Added for the glowing area effect
} from 'chart.js';
import moment from 'moment';
import axios from 'axios';
import { Activity, Calendar } from 'lucide-react';
import Loader from '../Loader';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const moodMap = {
  1: { emoji: '😞', label: 'Very Sad' },
  2: { emoji: '😕', label: 'Sad' },
  3: { emoji: '😐', label: 'Neutral' },
  4: { emoji: '🙂', label: 'Happy' },
  5: { emoji: '😄', label: 'Very Happy' }
};

const monthMap = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12'
};

function MoodChart({ width = '', marginTop = '', marginLR = '' }) {
  const currentMonthName = new Date().toLocaleString('en-US', { month: 'long' });
  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchMoodData = async () => {
    const year = new Date().getFullYear();
    const monthNumber = monthMap[selectedMonth];
    const queryMonth = `${year}-${monthNumber}`;

    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/analytics/mood?month=${queryMonth}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      const responseData = res.data;
      const daysInMonth = moment(queryMonth, 'YYYY-MM').daysInMonth();
      const labels = Array.from({ length: daysInMonth }, (_, i) =>
        moment(`${queryMonth}-${String(i + 1).padStart(2, '0')}`).format('D MMM')
      );

      const moodMapByDate = {};
      responseData.forEach(entry => {
        const formattedDate = moment(entry.entryDate).format('D MMM');
        moodMapByDate[formattedDate] = entry.moodRating;
      });

      const moodRatings = labels.map(label => moodMapByDate[label] || null);

      setChartData({
        labels,
        datasets: [
          {
            label: 'Mental State',
            data: moodRatings,
            borderColor: '#06b6d4', // Cyan neon
            backgroundColor: 'rgba(6, 182, 212, 0.1)', // Glow fill
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: '#06b6d4',
            pointBorderColor: '#fff',
            pointHoverRadius: 8,
            pointHoverBackgroundColor: '#fff',
            borderWidth: 3,
            shadowBlur: 10,
          }
        ]
      });
    } catch (err) {
      console.error('Error fetching mood data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoodData();
  }, [selectedMonth]);

  return (
    <div className={`relative bg-slate-950 border border-cyan-500/30 p-6 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.1)] overflow-hidden ${width} ${marginTop} ${marginLR}`}>
      {/* Decorative HUD Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      <div className="absolute bottom-0 right-0 p-2 opacity-5 italic font-black text-6xl text-cyan-500 select-none">
        MOOD_ANALYTICS
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase flex items-center gap-2">
            <Activity className="text-cyan-400 animate-pulse" size={24} />
            Mental State Log
          </h2>
          <p className="text-[10px] font-mono text-cyan-500/60 tracking-widest uppercase">
            Analysis Mode: {selectedMonth} Status
          </p>
        </div>

        <div className="relative group">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 size-4" />
          <select
            className="bg-slate-900 border border-cyan-500/40 text-cyan-100 pl-10 pr-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest focus:ring-2 focus:ring-cyan-500 outline-none transition-all cursor-pointer hover:bg-slate-800"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {Object.keys(monthMap).map((month) => (
              <option key={month} value={month} className="bg-slate-900 text-white">{month}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-[350px] w-full relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-cyan-500 font-mono text-xs animate-pulse tracking-[0.3em]">RECALIBRATING DATA...</p>
          </div>
        ) : chartData ? (
          <Line
            data={chartData}
            options={{
              maintainAspectRatio: false,
              responsive: true,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  titleFont: { family: 'monospace', size: 12 },
                  bodyFont: { family: 'monospace', size: 14 },
                  borderColor: '#06b6d4',
                  borderWidth: 1,
                  padding: 12,
                  displayColors: false,
                  callbacks: {
                    label: function (ctx) {
                      const rating = ctx.raw;
                      const mood = moodMap[rating];
                      return [`CONDITION: ${mood?.label.toUpperCase()}`, `STABILITY: ${rating}/5`];
                    }
                  }
                }
              },
              scales: {
                x: {
                  grid: { color: 'rgba(6, 182, 212, 0.05)', drawBorder: false },
                  ticks: { color: 'rgba(6, 182, 212, 0.5)', font: { family: 'monospace', size: 10 } }
                },
                y: {
                  min: 0,
                  max: 6,
                  grid: { color: 'rgba(6, 182, 212, 0.05)', drawBorder: false },
                  ticks: {
                    stepSize: 1,
                    color: 'rgba(6, 182, 212, 0.5)',
                    font: { family: 'monospace', size: 10 },
                    callback: (val) => val > 0 && val < 6 ? val : ''
                  }
                }
              }
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full border border-dashed border-cyan-500/20 rounded-xl">
            <p className="font-mono text-cyan-700 uppercase tracking-widest text-sm">No Signal Detected</p>
          </div>
        )}
      </div>
      
      {/* Bottom Status Bar */}
      <div className="mt-6 flex justify-between items-center text-[9px] font-mono text-cyan-500/40 uppercase tracking-[0.2em]">
         <span>System Stability: Optimal</span>
         <span>User_ID: {localStorage.getItem('user_id') || 'Current session'}</span>
      </div>
    </div>
  );
}

export default MoodChart;