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
import { Droplets, Calendar, Waves, Info } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const monthMap = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12'
};

function WaterIntakeChart({ width = '', marginTop = '', marginLR = '' }) {
  const currentMonthName = new Date().toLocaleString('en-US', { month: 'long' });
  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    const currentYear = new Date().getFullYear();
    const monthNum = monthMap[selectedMonth];
    const queryMonth = `${currentYear}-${monthNum}`;

    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/analytics/water-intake?month=${queryMonth}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      const responseData = res.data;
      const daysInMonth = moment(queryMonth, 'YYYY-MM').daysInMonth();

      const labels = Array.from({ length: daysInMonth }, (_, i) =>
        moment(`${queryMonth}-${String(i + 1).padStart(2, '0')}`).format('D MMM')
      );

      const dataMap = {};
      responseData.forEach(entry => {
        const formattedDate = moment(entry.date).format('D MMM');
        dataMap[formattedDate] = entry.waterLiters;
      });

      const data = labels.map(label => dataMap[label] || 0);

      setChartData({
        labels,
        datasets: [
          {
            label: 'Fluid Level (L)',
            data,
            backgroundColor: (context) => {
              const ctx = context.chart.ctx;
              const gradient = ctx.createLinearGradient(0, 0, 0, 400);
              gradient.addColorStop(0, '#22d3ee'); // neon cyan
              gradient.addColorStop(1, '#0f172a'); // dark fade
              return gradient;
            },
            borderRadius: 6,
            borderWidth: 1,
            borderColor: 'rgba(34,211,238,0.4)',
            hoverBackgroundColor: '#67e8f9',
          }
        ]
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  return (
    <div className={`relative bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-[0_0_40px_rgba(34,211,238,0.08)] hover:scale-[1.01] transition-all duration-300 overflow-hidden ${width} ${marginTop} ${marginLR}`}>

      {/* 🔥 TOP GLOW LINE */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

      {/* 🌊 Background Icon */}
      <div className="absolute -bottom-10 -right-10 opacity-10">
        <Waves size={240} className="text-cyan-400" />
      </div>

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 relative z-10">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-3">
            <Droplets className="text-cyan-400 animate-pulse" size={20} />
            Hydration Tracker
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">
            Monthly Water Intake
          </p>
        </div>

        {/* MONTH SELECT */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 size-4" />
          <select
            className="bg-black/40 border border-white/10 text-cyan-100 pl-10 pr-4 py-2 rounded-xl text-xs uppercase focus:ring-2 focus:ring-cyan-400 outline-none"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {Object.keys(monthMap).map((month) => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>
      </div>

      {/* CHART */}
      <div className="h-[360px] w-full">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-10 h-10 border-4 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : chartData ? (
          <Bar data={chartData} options={{
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: '#64748b' }, grid: { display: false } },
              y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
          }} />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            No Data
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="mt-4 flex justify-between text-[10px] text-slate-500">
        <span>Recommended: 3.5L/day</span>
        <span className="text-cyan-400">Active</span>
      </div>

    </div>
  );
}

export default WaterIntakeChart;