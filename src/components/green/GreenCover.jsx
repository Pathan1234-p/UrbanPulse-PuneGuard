import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';
import { 
  TreeDeciduous, TrendingUp, DollarSign, Thermometer, Zap, 
  ChevronRight, Calendar, Info, Download, ArrowRight
} from 'lucide-react';

const GreenCover = ({ data }) => {
  const { wards } = data;
  
  // ROI Calculator State
  const [selectedWard, setSelectedWard] = useState(wards[0]?.name || '');
  const [numTrees, setNumTrees] = useState(10000);
  const [treeType, setTreeType] = useState('Native Shade Tree');
  const [budget, setBudget] = useState(500000);

  const wardData = wards.find(w => w.name === selectedWard) || wards[0];
  
  // ROI Calculations
  const tempReduction = (numTrees * 0.000004).toFixed(3);
  const co2Absorbed = (numTrees * 22 / 1000).toFixed(1); // tCO2
  const energySaved = (tempReduction * 18).toFixed(1); // MWh approx
  const costPerDegree = (budget / (tempReduction || 0.001)).toLocaleString(undefined, { maximumFractionDigits: 0 });
  const payback = (budget / (parseFloat(energySaved) * 5000 + 1)).toFixed(1); // Approx 5000 Rs per MWh

  const groupedData = wards ? wards.slice(0, 10).map(w => ({
    name: w.name,
    Population: w.populationPercent || 0,
    Trees: w.treePercent || 0
  })) : [];

  const treesNeededData = wards ? [...wards]
    .sort((a, b) => (b.treesNeeded || 0) - (a.treesNeeded || 0))
    .slice(0, 8)
    .map(w => ({
      name: w.name,
      needed: Math.round(w.treesNeeded || 0),
      level: w.riskLevel
    })) : [];

  return (
    <div className="space-y-8">
      {/* Top Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-6 rounded-card">
          <h3 className="text-sm font-bold text-textPrimary mb-6 flex items-center gap-2">
            <TreeDeciduous className="w-4 h-4 text-safe" /> Population vs Green Cover Density
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={groupedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                <Legend />
                <Bar dataKey="Population" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Trees" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-card">
          <h3 className="text-sm font-bold text-textPrimary mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Top 8 Wards by Tree Deficit
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={treesNeededData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                <Bar dataKey="needed" radius={[0, 4, 4, 0]}>
                  {treesNeededData.map((entry, index) => (
                    <Cell key={index} fill={entry.level === 'CRITICAL' ? '#ef4444' : '#f97316'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4-Phase Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { phase: 'Phase 1', time: '0-6 months', task: 'Emergency 50K trees, 12 cooling centers', color: 'bg-critical' },
          { phase: 'Phase 2', time: '6-18 months', task: '200K trees, street plantation drives', color: 'bg-primary' },
          { phase: 'Phase 3', time: '1-3 years', task: 'Green corridors, 8 urban mini-forests', color: 'bg-warning' },
          { phase: 'Phase 4', time: 'Ongoing', task: 'IoT monitoring, AI alerts, PMC reporting', color: 'bg-safe' }
        ].map((p, i) => (
          <div key={i} className="bg-card border border-border p-4 rounded-card relative group hover:border-primary/50 transition-all">
            <div className={`w-1 h-12 rounded-full absolute left-0 top-1/2 -translate-y-1/2 ${p.color}`} />
            <p className="text-[10px] font-bold text-textMuted uppercase tracking-widest">{p.phase} • {p.time}</p>
            <h4 className="text-xs font-bold text-textPrimary mt-1">{p.task}</h4>
          </div>
        ))}
      </div>

      {/* Plantation ROI Calculator */}
      <div className="bg-card border border-primary/20 p-8 rounded-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-textPrimary flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-safe" /> Plantation ROI Calculator
              </h3>
              <p className="text-xs text-textMuted">Quantify the environmental and economic impact of tree planting.</p>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-textMuted uppercase">Target Ward</label>
                <select value={selectedWard} onChange={(e) => setSelectedWard(e.target.value)} className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-xs">
                  {wards.map(w => <option key={w.name} value={w.name} className="bg-card">{w.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-textMuted uppercase">
                  <span>Number of Trees</span>
                  <span className="text-primary">{numTrees.toLocaleString()}</span>
                </div>
                <input type="range" min="1000" max="500000" step="1000" value={numTrees} onChange={(e) => setNumTrees(parseInt(e.target.value))} className="w-full accent-primary h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-textMuted uppercase">Tree Species Category</label>
                <select value={treeType} onChange={(e) => setTreeType(e.target.value)} className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-xs">
                  <option className="bg-card">Native Shade Tree</option>
                  <option className="bg-card">Fruit Tree</option>
                  <option className="bg-card">Avenue Tree</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-textMuted uppercase">Budget Allocated (₹)</label>
                <input type="number" value={budget} onChange={(e) => setBudget(parseInt(e.target.value))} className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-xs" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: Thermometer, label: 'Temp Reduction', value: `-${tempReduction}°C`, color: 'text-critical' },
              { icon: Calendar, label: 'CO₂ Absorbed', value: `${co2Absorbed} t`, color: 'text-safe' },
              { icon: Zap, label: 'Energy Saved', value: `${energySaved} MWh`, color: 'text-warning' },
              { icon: Info, label: 'Cost per Degree', value: `₹${costPerDegree}`, color: 'text-info' },
              { icon: TrendingUp, label: 'Payback Period', value: `${payback} Yrs`, color: 'text-primary' },
              { icon: TreeDeciduous, label: 'New Risk Score', value: `${Math.max(10, (wardData?.heatRiskScore || 50) - Math.round(numTrees/5000))}`, color: 'text-safe' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-card border border-white/5 flex flex-col items-center justify-center text-center">
                <stat.icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <p className="text-[8px] font-bold text-textMuted uppercase mb-1">{stat.label}</p>
                <p className="text-lg font-black text-textPrimary tracking-tighter">{stat.value}</p>
              </div>
            ))}
            <div className="col-span-full mt-4">
              <button 
                onClick={() => window.print()}
                className="w-full py-3 bg-safe text-white font-bold rounded-lg hover:bg-green-600 transition-all flex items-center justify-center gap-2 text-xs"
              >
                <Download className="w-4 h-4" /> GENERATE INVESTMENT REPORT
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Ward Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wards.slice(0, 9).map((ward, i) => (
          <div key={i} className="bg-card border border-border p-6 rounded-card space-y-4 hover:border-safe/50 transition-all">
            <div className="flex justify-between items-start">
              <h4 className="font-bold text-textPrimary">{ward.name}</h4>
              <span className={`text-[8px] font-bold px-2 py-0.5 rounded-tag uppercase ${ward.riskLevel === 'CRITICAL' ? 'bg-critical/20 text-critical' : 'bg-primary/20 text-primary'}`}>
                {ward.riskLevel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-[10px]">
              <div>
                <p className="text-textMuted uppercase font-bold">Existing</p>
                <p className="text-sm font-bold text-textPrimary">{(ward.noOfTrees || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-textMuted uppercase font-bold">Needed</p>
                <p className="text-sm font-bold text-safe">+{Math.round(ward.treesNeeded).toLocaleString()}</p>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[8px] font-bold uppercase">
                <span>Coverage Progress</span>
                <span>{ward.treePercent}% / {ward.populationPercent}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex">
                <div className="h-full bg-safe" style={{ width: `${(ward.treePercent/ward.populationPercent)*100}%` }} />
              </div>
            </div>
            <button className="w-full pt-4 text-[10px] font-bold text-textMuted hover:text-primary flex items-center justify-center gap-1 uppercase tracking-widest border-t border-border mt-4">
              View Detailed Strategy <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GreenCover;
