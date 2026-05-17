import React from 'react';
import { 
  BarChart3, 
  Map as MapIcon, 
  Flame, 
  Zap, 
  TreeDeciduous, 
  CloudRain, 
  Bot 
} from 'lucide-react';

const tabs = [
  { id: 'Overview', label: 'Overview', icon: BarChart3 },
  { id: 'Heat Map', label: 'Heat Map', icon: MapIcon },
  { id: 'Heat Risk', label: 'Heat Risk', icon: Flame },
  { id: 'Energy', label: 'Energy', icon: Zap },
  { id: 'Green Cover', label: 'Green Cover', icon: TreeDeciduous },
  { id: 'Climate', label: 'Climate', icon: CloudRain },
  { id: 'AI Advisor', label: 'AI Advisor', icon: Bot },
];

const TabNavigation = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="bg-card border-b border-border overflow-x-auto no-scrollbar sticky top-[73px] z-40">
      <div className="container mx-auto px-4 flex items-center justify-between min-w-max md:min-w-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative whitespace-nowrap
                ${isActive ? 'text-primary' : 'text-textMuted hover:text-textPrimary hover:bg-white/5'}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-textMuted'}`} />
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full shadow-[0_-4px_10px_rgba(249,115,22,0.5)]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default TabNavigation;
