import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ShieldAlert, TreeDeciduous, CloudRain, Info } from 'lucide-react';

const wardCoordinates = {
  "Aundh": [18.5590, 73.8078],
  "Warje-Karvenagar": [18.4878, 73.8032],
  "Karve Rd/Kothrud": [18.5074, 73.8231],
  "Ghole Rd": [18.5195, 73.8553],
  "Dhole-Patil Rd": [18.5548, 73.9022],
  "Sangamwadi": [18.5536, 73.8856],
  "Yerwada/Nagar Rd": [18.5516, 73.9153],
  "Dhankawadi": [18.4706, 73.8650],
  "Hadapsar": [18.5089, 73.9259],
  "Sahakarnagar": [18.4939, 73.8483],
  "Bibvewadi": [18.4756, 73.8527],
  "Bhawani Peth": [18.5124, 73.8639],
  "Tilak Rd": [18.5047, 73.8474],
  "Kasba/Vishrambaugwada": [18.5195, 73.8553],
  "Forest Area (PMC)": [18.5314, 73.7756]
};

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const HeatMap = ({ data }) => {
  const [activeLayer, setActiveLayer] = useState('Heat Risk');
  const { wards } = data;

  const getColor = (ward) => {
    if (activeLayer === 'Heat Risk') {
      if (ward.riskLevel === 'CRITICAL') return '#ef4444';
      if (ward.riskLevel === 'HIGH') return '#f97316';
      if (ward.riskLevel === 'MODERATE') return '#eab308';
      return '#22c55e';
    } else if (activeLayer === 'Tree Coverage') {
      if (ward.treePercent > 20) return '#166534';
      if (ward.treePercent > 10) return '#22c55e';
      if (ward.treePercent > 5) return '#86efac';
      return '#fef08a';
    } else { // Rainfall Zones (Mock logic for zones)
      const lat = wardCoordinates[ward.name]?.[0] || 18.52;
      if (lat > 18.53) return '#1e40af';
      if (lat > 18.5) return '#3b82f6';
      return '#93c5fd';
    }
  };

  const criticalTicker = wards ? wards.filter(w => w.riskLevel === 'CRITICAL').map(w => `${w.name} ${(w.treePercent || 0)}% trees`).join(' · ') : '';
  const highTicker = wards ? wards.filter(w => w.riskLevel === 'HIGH').map(w => `${w.name} ${(w.treePercent || 0)}% trees`).join(' · ') : '';

  return (
    <div className="space-y-4">
      {/* Heat Ticker */}
      <div className="bg-card border border-border rounded-lg py-2 px-4 overflow-hidden relative">
        <div className="flex whitespace-nowrap animate-marquee items-center gap-6">
          <span className="flex items-center gap-2">
            <span className="text-critical font-bold">🔴 CRITICAL:</span>
            <span className="text-textPrimary text-xs">{criticalTicker}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-primary font-bold">🟠 HIGH RISK:</span>
            <span className="text-textPrimary text-xs">{highTicker}</span>
          </span>
        </div>
        {/* Marquee Animation needs to be defined in CSS if not already */}
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-marquee {
            display: inline-flex;
            animation: marquee 30s linear infinite;
          }
          .animate-marquee:hover {
            animation-play-state: paused;
          }
        `}</style>
      </div>

      <div className="relative h-[600px] rounded-card border border-border overflow-hidden">
        {/* Layer Controls */}
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <div className="bg-card/90 backdrop-blur-md border border-border p-1 rounded-lg flex flex-col gap-1">
            <button 
              onClick={() => setActiveLayer('Heat Risk')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all ${activeLayer === 'Heat Risk' ? 'bg-primary text-white shadow-lg' : 'text-textMuted hover:text-textPrimary'}`}
            >
              Heat Risk
            </button>
            <button 
              onClick={() => setActiveLayer('Tree Coverage')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all ${activeLayer === 'Tree Coverage' ? 'bg-safe text-white shadow-lg' : 'text-textMuted hover:text-textPrimary'}`}
            >
              Tree Coverage
            </button>
            <button 
              onClick={() => setActiveLayer('Rainfall Zones')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all ${activeLayer === 'Rainfall Zones' ? 'bg-info text-white shadow-lg' : 'text-textMuted hover:text-textPrimary'}`}
            >
              Rainfall Zones
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 z-[1000] bg-card/90 backdrop-blur-md border border-border p-4 rounded-card w-48 shadow-2xl">
          <h4 className="text-[10px] font-bold text-textMuted uppercase mb-3 tracking-widest">{activeLayer} Legend</h4>
          <div className="space-y-2">
            {activeLayer === 'Heat Risk' ? (
              <>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-critical" /> Critical (&gt;70)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-primary" /> High (45-70)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-warning" /> Moderate (20-45)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-safe" /> Low (&lt;20)</div>
              </>
            ) : activeLayer === 'Tree Coverage' ? (
              <>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#166534]" /> Dense (&gt;20%)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#22c55e]" /> Good (10-20%)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#86efac]" /> Fair (5-10%)</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#fef08a]" /> Poor (&lt;5%)</div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#1e40af]" /> High Rainfall</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#3b82f6]" /> Moderate</div>
                <div className="flex items-center gap-2 text-xs font-bold"><div className="w-3 h-3 rounded-full bg-[#93c5fd]" /> Low Rainfall</div>
              </>
            )}
          </div>
        </div>

        <MapContainer center={[18.5204, 73.8567]} zoom={12} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          
          {wards.map((ward, i) => {
            const coords = wardCoordinates[ward.name];
            if (!coords) return null;

            const color = getColor(ward);
            const radius = ward.heatRiskScore / 2;

            return (
              <React.Fragment key={i}>
                <CircleMarker
                  center={coords}
                  radius={radius}
                  pathOptions={{ 
                    fillColor: color, 
                    color: color, 
                    weight: 1, 
                    fillOpacity: 0.6,
                    className: ward.riskLevel === 'CRITICAL' ? 'animate-pulse-red' : ''
                  }}
                >
                  <Popup>
                    <div className="p-1 min-w-[200px]">
                      <h3 className="font-bold text-lg mb-2 text-white">{ward.name}</h3>
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="bg-white/5 p-2 rounded">
                          <p className="text-[10px] text-textMuted uppercase font-bold">Heat Risk</p>
                          <p className={`text-sm font-bold ${ward.riskLevel === 'CRITICAL' ? 'text-critical' : 'text-primary'}`}>{ward.heatRiskScore}</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded">
                          <p className="text-[10px] text-textMuted uppercase font-bold">Risk Level</p>
                          <p className="text-[10px] px-1 py-0.5 bg-primary/20 text-primary rounded inline-block font-bold">{ward.riskLevel}</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded">
                          <p className="text-[10px] text-textMuted uppercase font-bold">Trees %</p>
                          <p className="text-sm font-bold text-safe">{ward.treePercent}%</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded">
                          <p className="text-[10px] text-textMuted uppercase font-bold">Pop %</p>
                          <p className="text-sm font-bold text-info">{ward.populationPercent}%</p>
                        </div>
                      </div>
                      <div className="space-y-1 mb-2">
                        <p className="text-[10px] font-bold text-textMuted uppercase">Deficit Impact</p>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-critical" style={{ width: `${ward.greenDeficit * 5}%` }} />
                        </div>
                      </div>
                      <div className="bg-safe/10 border border-safe/20 p-2 rounded text-[10px] text-safe font-bold">
                        Plant {Math.round(ward.treesNeeded).toLocaleString()} trees to balance.
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              </React.Fragment>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};

export default HeatMap;
