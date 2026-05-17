import React, { useState } from 'react';
import { 
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { 
  Flame, HelpCircle, ChevronDown, ChevronUp, Search
} from 'lucide-react';

const WardRiskAnalysis = ({ data }) => {
  const { wards } = data;
  const [expandedWard, setExpandedWard] = useState(null);
  const [subTab, setSubTab] = useState('Analysis');
  const [compA, setCompA] = useState(wards?.[0]?.name || '');
  const [compB, setCompB] = useState(wards?.[1]?.name || '');

  const safe = (val, def = 0) => {
    const p = parseFloat(val);
    return isNaN(p) ? def : p;
  };

  const riskDistribution = [
    { name: 'CRITICAL', value: wards ? wards.filter(w => w.riskLevel === 'CRITICAL').length : 0, color: '#ef4444' },
    { name: 'HIGH', value: wards ? wards.filter(w => w.riskLevel === 'HIGH').length : 0, color: '#f97316' },
    { name: 'MODERATE', value: wards ? wards.filter(w => w.riskLevel === 'MODERATE').length : 0, color: '#eab308' },
    { name: 'LOW', value: wards ? wards.filter(w => w.riskLevel === 'LOW').length : 0, color: '#22c55e' },
  ];

  const wardA = wards?.find(w => w.name === compA);
  const wardB = wards?.find(w => w.name === compB);

  const comparisonData = [
    { subject: 'Tree Cover', A: safe(wardA?.treePercent), B: safe(wardB?.treePercent), fullMark: 25 },
    { subject: 'Pop Density', A: safe(wardA?.populationPercent), B: safe(wardB?.populationPercent), fullMark: 10 },
    { subject: 'Heat Risk', A: safe(wardA?.heatRiskScore), B: safe(wardB?.heatRiskScore), fullMark: 100 },
    { subject: 'Carbon Load', A: 50, B: 30, fullMark: 100 },
    { subject: 'Deficit', A: safe(wardA?.greenDeficit), B: safe(wardB?.greenDeficit), fullMark: 10 },
  ];

  const safeWards = (wards || []).map(w => ({
    ...w,
    heatRiskScore: safe(w.heatRiskScore),
    populationPercent: safe(w.populationPercent),
    treePercent: safe(w.treePercent)
  }));

  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b border-border mb-4">
        <button onClick={() => setSubTab('Analysis')} className={`px-4 py-2 text-xs font-bold uppercase tracking-widest ${subTab === 'Analysis' ? 'text-primary border-b-2 border-primary' : 'text-textMuted'}`}>Risk Analysis</button>
        <button onClick={() => setSubTab('Comparison')} className={`px-4 py-2 text-xs font-bold uppercase tracking-widest ${subTab === 'Comparison' ? 'text-primary border-b-2 border-primary' : 'text-textMuted'}`}>Ward Comparison</button>
      </div>

      {subTab === 'Analysis' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card border border-border rounded-card overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2"><Flame className="w-4 h-4 text-critical" /> Ward Risk Leaderboard</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-textMuted font-bold uppercase tracking-wider">
                  <tr><th className="px-4 py-3">Rank</th><th className="px-4 py-3">Ward Name</th><th className="px-4 py-3 text-center">Pop %</th><th className="px-4 py-3 text-center">Trees %</th><th className="px-4 py-3 text-center">Score</th><th className="px-4 py-3 text-center">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[...safeWards].sort((a, b) => b.heatRiskScore - a.heatRiskScore).map((ward, i) => (
                    <React.Fragment key={i}>
                      <tr className={`hover:bg-white/5 cursor-pointer transition-colors ${expandedWard === i ? 'bg-primary/5' : ''}`} onClick={() => setExpandedWard(expandedWard === i ? null : i)}>
                        <td className="px-4 py-4 font-mono text-textMuted">#{i+1}</td>
                        <td className="px-4 py-4 font-bold">{ward.name}</td>
                        <td className="px-4 py-4 text-center">{ward.populationPercent}%</td>
                        <td className="px-4 py-4 text-center">{ward.treePercent}%</td>
                        <td className="px-4 py-4 text-center"><span className={`px-2 py-1 rounded font-bold ${ward.heatRiskScore > 70 ? 'bg-critical/20 text-critical' : ward.heatRiskScore > 45 ? 'bg-primary/20 text-primary' : 'bg-safe/20 text-safe'}`}>{ward.heatRiskScore}</span></td>
                        <td className="px-4 py-4 text-center">{expandedWard === i ? <ChevronUp className="w-4 h-4 mx-auto" /> : <ChevronDown className="w-4 h-4 mx-auto" />}</td>
                      </tr>
                      {expandedWard === i && (
                        <tr className="bg-white/5"><td colSpan="6" className="p-6">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                            <div className="space-y-4">
                              <h4 className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Resource Comparison</h4>
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] mb-1"><span>Pop Weight</span> <span>{ward.populationPercent}%</span></div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-info" style={{ width: `${ward.populationPercent * 8}%` }} /></div>
                              </div>
                            </div>
                            <div className="space-y-2 border-l border-border pl-6"><h4 className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Recommendation</h4><p className="text-xs text-textPrimary leading-relaxed">Plant more trees in this ward to mitigate UHI. Estimated energy saving: <span className="text-warning font-bold">~14% reduction</span>.</p></div>
                            <div className="space-y-3 border-l border-border pl-6"><h4 className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Risk Level</h4><div className={`p-4 rounded-lg flex flex-col items-center justify-center gap-2 ${ward.riskLevel === 'CRITICAL' ? 'bg-critical/10 border border-critical/30' : 'bg-primary/10 border border-primary/30'}`}><span className={`text-xl font-black ${ward.riskLevel === 'CRITICAL' ? 'text-critical' : 'text-primary'}`}>{ward.riskLevel}</span></div></div>
                          </div>
                        </td></tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-card border border-border p-6 rounded-card">
              <h3 className="font-bold mb-4 text-xs uppercase tracking-widest text-textMuted">Risk Distribution</h3>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={riskDistribution} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {riskDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                    <Legend verticalAlign="bottom" align="center" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-card border border-border p-6 rounded-card">
              <h3 className="font-bold mb-4 text-xs uppercase tracking-widest text-textMuted">Pop vs Trees Correlation</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis type="number" dataKey="populationPercent" name="Population" unit="%" stroke="#64748b" fontSize={10} />
                    <YAxis type="number" dataKey="treePercent" name="Tree Cover" unit="%" stroke="#64748b" fontSize={10} />
                    <ZAxis type="number" dataKey="heatRiskScore" range={[50, 400]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                    <Scatter name="Wards" data={safeWards} fill="#f97316">
                      {safeWards.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.heatRiskScore > 70 ? '#ef4444' : '#f97316'} />)}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-card p-8">
          <div className="flex flex-col md:flex-row items-center justify-center gap-12 mb-12">
            <div className="flex-1 max-w-sm space-y-6 text-center">
              <select value={compA} onChange={(e) => setCompA(e.target.value)} className="w-full bg-white/5 border border-border rounded-lg px-4 py-3 text-sm">{wards?.map(w => <option key={w.name} value={w.name} className="bg-card">{w.name}</option>)}</select>
              <div className="bg-white/5 p-6 rounded-card border border-white/5 space-y-2">
                <div className={`text-6xl font-black ${wardA?.riskLevel === 'CRITICAL' ? 'text-critical' : 'text-primary'}`}>{wardA?.heatRiskScore || 0}</div>
                <div className="text-xs font-bold text-textMuted uppercase tracking-widest">Heat Risk Score</div>
              </div>
            </div>
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center font-black text-xl text-white">VS</div>
            <div className="flex-1 max-w-sm space-y-6 text-center">
              <select value={compB} onChange={(e) => setCompB(e.target.value)} className="w-full bg-white/5 border border-border rounded-lg px-4 py-3 text-sm">{wards?.map(w => <option key={w.name} value={w.name} className="bg-card">{w.name}</option>)}</select>
              <div className="bg-white/5 p-6 rounded-card border border-white/5 space-y-2">
                <div className={`text-6xl font-black ${wardB?.riskLevel === 'CRITICAL' ? 'text-critical' : 'text-primary'}`}>{wardB?.heatRiskScore || 0}</div>
                <div className="text-xs font-bold text-textMuted uppercase tracking-widest">Heat Risk Score</div>
              </div>
            </div>
          </div>
          <div className="max-w-4xl mx-auto bg-white/5 rounded-card p-8 border border-white/5">
            <h3 className="text-center font-bold text-textMuted uppercase tracking-widest mb-8">Performance Radar Comparison</h3>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={comparisonData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Radar name={compA} dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.6} />
                  <Radar name={compB} dataKey="B" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b' }} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardRiskAnalysis;
