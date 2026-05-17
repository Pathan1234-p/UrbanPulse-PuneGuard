import React, { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { 
  Zap, Wind, Sun, Car, Home, Factory, 
  AlertCircle, ShieldCheck, TrendingUp, Info, ChevronRight, TreeDeciduous
} from 'lucide-react';

const EnergyManagement = ({ data }) => {
  const { wards, carbon, energy } = data;
  
  const [selectedMonth, setSelectedMonth] = useState(4); // May
  const [tempIncrease, setTempIncrease] = useState(2);
  const [greenChange, setGreenChange] = useState(5);
  const [alerts, setAlerts] = useState([
    { id: 1, time: '09:14', ward: 'Kasba', level: 'critical', text: 'Heat index 87/100 — Activate cooling center' },
    { id: 2, time: '09:11', ward: 'Citywide', level: 'high', text: 'Energy demand spike predicted for April 28 (+18%)' },
    { id: 3, time: '09:08', ward: 'Bhawani Peth', level: 'moderate', text: '0 rainfall last 15 days — irrigation advisory' },
    { id: 4, time: '09:05', ward: 'Aundh', level: 'low', text: 'Tree cover stable — no action needed' },
  ]);

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const safe = (val, def = 0) => {
    const p = parseFloat(val);
    return isNaN(p) ? def : p;
  };

  const baseIndex = safe(energy?.monthlyIndex?.[selectedMonth], 50);
  const adjustedIndex = Math.min(100, Math.max(0, baseIndex + (tempIncrease * 3.2) - (greenChange * 0.9)));
  const tCO2Extra = (tempIncrease * 420).toLocaleString();

  useEffect(() => {
    const alertPool = [
      { id: 10, time: '10:22', ward: 'Bibvewadi', level: 'critical', text: 'Transformer load at 94% — Cooling priority' },
      { id: 11, time: '10:15', ward: 'Hadapsar', level: 'high', text: 'Thermal hotspot detected via satellite' },
      { id: 12, time: '10:08', ward: 'Tilak Rd', level: 'moderate', text: 'Groundwater level alert: Sector 4' },
      { id: 13, time: '10:02', ward: 'Sangamwadi', level: 'low', text: 'Solar yield optimal: 4.2 MWh generated' },
    ];
    const interval = setInterval(() => {
      setAlerts(prev => {
        const next = [...prev];
        const newAlert = { ...alertPool[Math.floor(Math.random() * alertPool.length)], id: Date.now() };
        newAlert.time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
        next.unshift(newAlert);
        return next.slice(0, 5);
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const safeCarbonSources = carbon?.sources?.map(s => ({ ...s, value: safe(s.value) })) || [];
  const safeElectricity = carbon?.electricity?.map(s => ({ ...s, value: safe(s.value) })) || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-card border border-border p-8 rounded-card grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2"><Zap className="w-5 h-5 text-primary" /> Energy Demand Predictor</h3>
              <p className="text-xs text-textMuted">Simulate how temperature and green cover affect city-wide demand.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold"><span>Select Month</span><span className="text-primary">{months[selectedMonth]}</span></div>
                <input type="range" min="0" max="11" value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="w-full accent-primary h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold"><span>Temp Increase</span><span className="text-critical">+{tempIncrease}°C</span></div>
                <input type="range" min="0" max="5" step="0.5" value={tempIncrease} onChange={(e) => setTempIncrease(parseFloat(e.target.value))} className="w-full accent-critical h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold"><span>Green Cover Change</span><span className="text-safe">{greenChange > 0 ? '+' : ''}{greenChange}%</span></div>
                <input type="range" min="-10" max="20" value={greenChange} onChange={(e) => setGreenChange(parseInt(e.target.value))} className="w-full accent-safe h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer" />
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center text-center space-y-6">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                <circle 
                  cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                  strokeDasharray={2 * Math.PI * 88}
                  strokeDashoffset={2 * Math.PI * 88 * (1 - (isNaN(adjustedIndex) ? 0.5 : adjustedIndex) / 100)}
                  strokeLinecap="round"
                  className={`transition-all duration-1000 ${adjustedIndex > 75 ? 'text-critical' : adjustedIndex > 55 ? 'text-primary' : 'text-safe'}`}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black">{Math.round(adjustedIndex) || 0}</span>
                <span className="text-[10px] text-textMuted font-bold uppercase">Demand Index</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-textMuted uppercase tracking-widest">Environmental Impact</p>
              <h4 className="text-xl font-bold text-textPrimary">+{tCO2Extra} tCO₂ / month</h4>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-bold flex items-center gap-2 text-sm"><Home className="w-4 h-4 text-info" /> Ward Energy Budget Status</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] text-left">
              <thead className="bg-white/5 text-textMuted font-bold uppercase tracking-wider">
                <tr><th className="px-4 py-3">Ward</th><th className="px-4 py-3 text-center">Intensity</th><th className="px-4 py-3 text-center">Cooling Load</th><th className="px-4 py-3 text-center">Carbon Status</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {wards.slice(0, 8).map((ward, i) => {
                  const intensity = safe((ward.populationPercent * 100) / Math.max(ward.treePercent, 0.5)).toFixed(1);
                  const load = Math.min(100, safe(intensity * 2.5)).toFixed(0);
                  const status = intensity > 20 ? 'OVER' : intensity > 10 ? 'BALANCED' : 'SURPLUS';
                  return (
                    <tr key={i} className="hover:bg-white/5">
                      <td className="px-4 py-3 font-bold">{ward.name}</td>
                      <td className="px-4 py-3 text-center text-textMuted">{intensity}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className={`h-full ${load > 70 ? 'bg-critical' : 'bg-primary'}`} style={{ width: `${load}%` }} />
                          </div>
                          <span>{load}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold ${status === 'OVER' ? 'bg-critical/20 text-critical' : status === 'BALANCED' ? 'bg-warning/20 text-warning' : 'bg-safe/20 text-safe'}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border p-6 rounded-card">
            <h3 className="text-xs font-bold text-textMuted uppercase mb-6 tracking-widest">Sector Carbon Breakdown</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={safeCarbonSources} dataKey="value" innerRadius={60} outerRadius={80} paddingAngle={5}>
                    {safeCarbonSources.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-card border border-border p-6 rounded-card">
            <h3 className="text-xs font-bold text-textMuted uppercase mb-6 tracking-widest">Electricity Consumption by Sector</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={safeElectricity} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-1 space-y-6">
        <div className="bg-card border border-border rounded-card flex flex-col h-[400px]">
          <div className="p-4 border-b border-border flex justify-between items-center bg-white/5">
            <h3 className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-critical rounded-full animate-pulse" /> Live Alert Feed
            </h3>
          </div>
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {alerts.map((alert, i) => (
              <div key={alert.id || i} className={`p-3 rounded-lg border-l-4 animate-fadeIn ${
                alert.level === 'critical' ? 'bg-critical/5 border-critical' : 
                alert.level === 'high' ? 'bg-primary/5 border-primary' : 
                alert.level === 'moderate' ? 'bg-warning/5 border-warning' : 'bg-safe/5 border-safe'
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[8px] font-mono text-textMuted">[{alert.time}] {alert.ward}</span>
                  <AlertCircle className={`w-3 h-3 ${alert.level === 'critical' ? 'text-critical' : 'text-primary'}`} />
                </div>
                <p className="text-[10px] text-textPrimary leading-tight mb-2">{alert.text}</p>
                <button className="text-[8px] font-bold text-primary hover:underline flex items-center gap-1">
                  ACKNOWLEDGE <ChevronRight className="w-2 h-2" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-textMuted uppercase tracking-widest px-1">Smart Interventions</h3>
          <div className="grid grid-cols-1 gap-3">
            {[
              { icon: TreeDeciduous, label: 'Plant 500K trees', sub: 'Save 11,000 tCO₂', color: 'text-safe' },
              { icon: Sun, label: '30% Solar Adoption', sub: 'Save 450 MWh/day', color: 'text-warning' },
              { icon: Car, label: '40% EV Transition', sub: 'Save 8,400 tCO₂', color: 'text-info' },
              { icon: Home, label: 'Cool Roofs citywide', sub: 'Reduce avg temp 1.2°C', color: 'text-primary' }
            ].map((card, i) => (
              <div key={i} className="bg-card border border-border p-4 rounded-lg flex items-center gap-4 group hover:border-primary/50 cursor-pointer transition-all">
                <div className={`p-2 rounded-lg bg-white/5 ${card.color}`}><card.icon className="w-5 h-5" /></div>
                <div><p className="text-xs font-bold text-textPrimary">{card.label}</p><p className="text-[10px] text-textMuted">{card.sub}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnergyManagement;
