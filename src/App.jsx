import React, { useState, useEffect } from 'react';
import Header from './components/common/Header';
import TabNavigation from './components/common/TabNavigation';
import Overview from './components/dashboard/Overview';
import HeatMap from './components/map/HeatMap';
import WardRiskAnalysis from './components/analysis/WardRiskAnalysis';
import EnergyManagement from './components/energy/EnergyManagement';
import GreenCover from './components/green/GreenCover';
import ClimateTrends from './components/climate/ClimateTrends';
import AIAdvisor from './components/ai/AIAdvisor';
import { loadAllData } from './utils/loadData';

function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await loadAllData();
        console.log("Loaded Pune Data:", result);
        setData(result);
        setLoading(false);
      } catch (err) {
        console.error("Error loading data:", err);
        setError("Failed to load datasets. Please ensure they exist in /public/data/");
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-primary">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xl font-bold animate-pulse">Initializing PuneGuard Mission Control...</p>
        <p className="text-textMuted mt-2">Parsing urban datasets and climate models...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-critical p-6">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold mb-2">Data Synchronization Error</h1>
        <p className="text-textPrimary text-center max-w-md">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-6 py-2 bg-primary text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'Overview': return <Overview data={data} />;
      case 'Heat Map': return <HeatMap data={data} />;
      case 'Heat Risk': return <WardRiskAnalysis data={data} />;
      case 'Energy': return <EnergyManagement data={data} />;
      case 'Green Cover': return <GreenCover data={data} />;
      case 'Climate': return <ClimateTrends data={data} />;
      case 'AI Advisor': return <AIAdvisor data={data} />;
      default: return <Overview data={data} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-textPrimary flex flex-col">
      <Header />
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-grow container mx-auto px-4 py-6">
        <div className="animate-fadeIn">
          {renderContent()}
        </div>
      </main>
      <footer className="py-4 border-t border-border text-center text-textMuted text-xs">
        © 2026 PUNEGUARD MISSION CONTROL — Urban Heat Resilience Framework
      </footer>
    </div>
  );
}

export default App;
