import React from 'react';

const StatCard = ({ title, value, subtext, icon: Icon, colorClass, trend }) => {
  return (
    <div className="bg-card border border-border p-5 rounded-card relative overflow-hidden group hover:border-primary/50 transition-all">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 ${colorClass}`} />
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-textMuted text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-3xl font-black text-textPrimary tracking-tight">{value}</h3>
          {subtext && <p className="text-[10px] text-textMuted mt-1 font-medium">{subtext}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${colorClass} bg-opacity-20 text-opacity-100`}>
          <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center gap-2 relative z-10">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-tag ${trend.isPositive ? 'bg-safe/10 text-safe' : 'bg-critical/10 text-critical'}`}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          <span className="text-[10px] text-textMuted">vs last year</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
