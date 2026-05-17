import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert } from 'lucide-react';

const Header = () => {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-primary p-2 rounded-lg">
          <ShieldAlert className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tighter text-textPrimary">
            PUNE<span className="text-primary">🔥</span>GUARD
          </h1>
          <p className="text-[10px] text-textMuted uppercase tracking-widest font-bold">Urban Resilience System</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-critical/10 border border-critical/20 rounded-full">
          <span className="w-2 h-2 bg-critical rounded-full animate-pulse"></span>
          <span className="text-[10px] font-bold text-critical uppercase tracking-wider">● Live Analysis</span>
        </div>
        
        <div className="text-right">
          <div className="text-sm font-bold text-textPrimary tabular-nums">
            {dateTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
          <div className="text-xs text-textMuted tabular-nums">
            {dateTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
