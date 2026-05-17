import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ComposedChart, Line
} from 'recharts';
import { 
  CloudRain, Thermometer, Calendar, Wind, Activity, 
  ArrowRight, Info, ShieldAlert, Sun, Snowflake, Droplets, TrendingUp
} from 'lucide-react';

const ClimateTrends = ({ data }) => {
  const { climate, wards } = data;
  const [selectedMonth, setSelectedMonth] = useState(null);

  const safe = (val, def = 0) => {
    const p = parseFloat(val);
    return isNaN(p) ? def : p;
  };

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyData = months.map((m, i) => {
    const monthData = climate ? climate.filter(d => parseInt(d.Month) === i + 1) : [];
    const avgMax = monthData.length > 0 
      ? monthData.reduce((acc, curr) => acc + safe(curr['Max Temp (°C)'] || curr['Max Temp']), 0) / monthData.length 
      : 32;
    const avgRain = monthData.length > 0 
      ? monthData.reduce((acc, curr) => acc + safe(curr['Rainfall (mm)'] || curr['Rainfall']), 0) / monthData.length * 30 
      : 5;
    return {
      name: m,
      temp: parseFloat(safe(avgMax, 32).toFixed(1)),
      rain: parseFloat(safe(avgRain, 5).toFixed(1))
    };
  });

  const calendarMonths = [
    { name: 'Jan', temp: 30.5, rain: 2, status: 'Stable' },
    { name: 'Feb', temp: 33.2, rain: 1, status: 'High' },
    { name: 'Mar', temp: 37.8, rain: 5, status: 'Critical' },
    { name: 'Apr', temp: 39.5, rain: 8, status: 'Critical' },
    { name: 'May', temp: 40.2, rain: 25, status: 'Critical' },
    { name: 'Jun', temp: 33.4, rain: 180, status: 'High' },
    { name: 'Jul', temp: 28.5, rain: 250, status: 'Stable' },
    { name: 'Aug', temp: 27.9, rain: 210, status: 'Stable' },
    { name: 'Sep', temp: 30.2, rain: 150, status: 'Stable' },
    { name: 'Oct', temp: 32.8, rain: 60, status: 'High' },
    { name: 'Nov', temp: 31.4, rain: 10, status: 'High' },
    { name: 'Dec', temp: 29.8, rain: 5, status: 'Stable' },
  ];

  const uhiData = [
    { subject: 'Peak Temp', A: 95, fullMark: 100 },
    { subject: 'Green Deficit', A: 82, fullMark: 100 },
    { subject: 'Impervious', A: 75, fullMark: 100 },
    { subject: 'Pop Density', A: 60, fullMark: 100 },
    { subject: 'Energy Demand', A: 88, fullMark: 100 },
    { subject: 'Heat Risk', A: 92, fullMark: 100 },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border p-6 rounded-card">
        <h3 className="font-bold text-textPrimary mb-8 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" /> City-wide Climate Trends (Rainfall vs Max Temp)
        </h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} unit="°C" />
              <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" fontSize={10} tickLine={false} axisLine={false} unit="mm" />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
              <Legend />
              <Area yAxisId="left" type="monotone" dataKey="temp" fill="#f97316" stroke="#f97316" fillOpacity={0.1} strokeWidth={2} name="Max Temp" />
              <Bar yAxisId="right" dataKey="rain" fill="#3b82f6" radius={[4, 4, 0, 0]} fillOpacity={0.6} name="Rainfall" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-textMuted uppercase tracking-widest flex items-center gap-2">
          <Calendar className="w-4 h-4 text-critical" /> Heat Stress Calendar
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {calendarMonths.map((m, i) => (
            <div key={i} onClick={() => setSelectedMonth(i)} className={`p-4 rounded-card border border-border cursor-pointer transition-all hover:scale-[1.02] ${selectedMonth === i ? 'ring-2 ring-primary border-transparent' : 'bg-card'}`}>
              <div className="flex justify-between items-start mb-2"><span className="text-xs font-bold text-textPrimary">{m.name}</span><div className={`w-2 h-2 rounded-full ${m.temp > 36 ? 'bg-critical' : m.temp > 32 ? 'bg-primary' : 'bg-info'}`} /></div>
              <p className="text-2xl font-black text-textPrimary tracking-tighter">{m.temp}°C</p>
              <p className="text-[8px] font-bold text-textMuted uppercase mt-1">Status: {m.status}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-8 rounded-card">
          <h3 className="text-sm font-bold text-textPrimary mb-8 flex items-center gap-2"><Activity className="w-4 h-4 text-critical" /> Urban Heat Island Radar</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={uhiData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar name="Intensifier" dataKey="A" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-card border border-border p-8 rounded-card space-y-6">
          <h3 className="text-sm font-bold text-textPrimary mb-6 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-info" /> UHI Intensity Projection (2030)</h3>
          <div className="p-4 rounded-lg bg-critical/5 border border-critical/20 flex justify-between items-center">
            <div><p className="text-[10px] font-bold text-critical uppercase">Business as Usual (BAU)</p><p className="text-xl font-black text-textPrimary">42°C Peak</p></div>
          </div>
          <div className="p-4 rounded-lg bg-safe/5 border border-safe/20 flex justify-between items-center">
            <div><p className="text-[10px] font-bold text-safe uppercase">Mitigated (Plan)</p><p className="text-xl font-black text-textPrimary">39°C Peak</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClimateTrends;
