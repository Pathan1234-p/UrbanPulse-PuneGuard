import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, Cell, ReferenceLine, ComposedChart
} from 'recharts';
import { ShieldAlert, Thermometer, TreeDeciduous, TreePine, ArrowRight, Zap, CloudRain } from 'lucide-react';
import StatCard from '../common/StatCard';

const Overview = ({ data }) => {
  const { wards, climate, energy } = data;

  try {
    const criticalWards = wards ? wards.filter(w => w.riskLevel === 'CRITICAL') : [];
    
    const avgMaxTemp = (climate && climate.length > 0) 
      ? Math.round(climate.reduce((acc, curr) => {
          const val = parseFloat(curr['Max Temp (°C)'] || curr['Max Temp'] || 0);
          return acc + (isNaN(val) ? 0 : val);
        }, 0) / climate.length) 
      : 0;

    const totalTreesNeeded = wards ? Math.round(wards.reduce((acc, curr) => acc + (curr.treesNeeded || 0), 0)).toLocaleString() : '0';
    const totalTreesExisting = wards ? Math.round(wards.reduce((acc, curr) => acc + (curr.noOfTrees || 0), 0)).toLocaleString() : '0';

    // Process monthly climate data
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyData = months.map((m, i) => {
      const monthData = climate ? climate.filter(d => parseInt(d.Month) === i + 1) : [];
      const avgMax = monthData.length > 0 
        ? monthData.reduce((acc, curr) => {
            const val = parseFloat(curr['Max Temp (°C)'] || curr['Max Temp'] || 0);
            return acc + (isNaN(val) ? 0 : val);
          }, 0) / monthData.length 
        : 32; // Fallback
      const avgMin = monthData.length > 0 
        ? monthData.reduce((acc, curr) => {
            const val = parseFloat(curr['Min Temp (°C)'] || curr['Min Temp'] || 0);
            return acc + (isNaN(val) ? 0 : val);
          }, 0) / monthData.length 
        : 20; // Fallback
      return {
        name: m,
        max: parseFloat(avgMax.toFixed(1)),
        min: parseFloat(avgMin.toFixed(1)),
        energy: energy?.monthlyIndex?.[i] || 0
      };
    });

    const rainfallData = [
      { year: 1981, rainfall: 780 }, { year: 1982, rainfall: 650 }, { year: 1983, rainfall: 920 },
      { year: 1984, rainfall: 840 }, { year: 1985, rainfall: 710 }, { year: 1986, rainfall: 680 },
      { year: 1987, rainfall: 590 }, { year: 1988, rainfall: 1050 }, { year: 1989, rainfall: 820 },
      { year: 1990, rainfall: 960 }, { year: 1991, rainfall: 880 }, { year: 1992, rainfall: 740 },
      { year: 1993, rainfall: 620 }, { year: 1994, rainfall: 1150 }, { year: 1995, rainfall: 790 },
      { year: 1996, rainfall: 830 }, { year: 1997, rainfall: 910 }, { year: 1998, rainfall: 870 },
    ];
    
    const sortedWards = wards ? [...wards].sort((a, b) => (b.heatRiskScore || 0) - (a.heatRiskScore || 0)) : [];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Critical Wards" 
            value={criticalWards.length} 
            subtext="Wards requiring immediate intervention"
            icon={ShieldAlert}
            colorClass="bg-critical"
            trend={{ value: "12%", isPositive: false }}
          />
          <StatCard 
            title="Avg Peak Temp" 
            value={`${avgMaxTemp}°C`} 
            subtext="City-wide average max temp"
            icon={Thermometer}
            colorClass="bg-primary"
            trend={{ value: "1.4°C", isPositive: false }}
          />
          <StatCard 
            title="Trees Needed" 
            value={totalTreesNeeded} 
            subtext="Total saplings required"
            icon={TreePine}
            colorClass="bg-warning"
          />
          <StatCard 
            title="Existing Trees" 
            value={totalTreesExisting} 
            subtext="Current tree count in PMC"
            icon={TreeDeciduous}
            colorClass="bg-safe"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border p-6 rounded-card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-textPrimary flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-primary" />
                Monthly Temperature Trends
              </h3>
              <span className="text-[10px] text-textMuted bg-white/5 px-2 py-1 rounded">THRESHOLD: 35°C</span>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} unit="°C" />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <ReferenceLine y={35} stroke="#ef4444" strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="max" stroke="#f97316" fillOpacity={1} fill="url(#colorMax)" strokeWidth={3} />
                  <Area type="monotone" dataKey="min" stroke="#3b82f6" fillOpacity={1} fill="url(#colorMin)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card border border-border p-6 rounded-card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-textPrimary flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning" />
                Energy Demand Index
              </h3>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <Bar dataKey="energy" radius={[4, 4, 0, 0]}>
                    {monthlyData.map((entry, index) => (
                      <Cell key={index} fill={entry.energy > 75 ? '#ef4444' : entry.energy > 60 ? '#f97316' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-card border border-border p-6 rounded-card lg:col-span-1">
            <h3 className="font-bold text-textPrimary mb-6 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-critical" />
              Top Critical Wards
            </h3>
            <div className="space-y-5">
              {sortedWards.slice(0, 4).map((ward, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-textPrimary">{ward.name}</span>
                    <span className="text-critical font-bold">{ward.heatRiskScore}/100</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-safe" style={{ width: `${Math.min(100, ward.treePercent * 5)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border p-6 rounded-card lg:col-span-2">
            <h3 className="font-bold text-textPrimary mb-6 flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-info" />
              Historical Annual Rainfall (1981-1998)
            </h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rainfallData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="year" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} unit="mm" />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <Line type="monotone" dataKey="rainfall" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="p-8 bg-critical/10 border border-critical/30 rounded-card text-critical">
        <h2 className="text-xl font-bold mb-2">Component Render Error</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    );
  }
};

export default Overview;
