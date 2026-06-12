import React, { useState } from 'react';
import { 
  Compass, 
  Layers, 
  MapPin, 
  Search, 
  Sliders, 
  ShieldCheck, 
  Info, 
  CheckCircle, 
  Activity, 
  InfoIcon, 
  Building,
  Maximize2,
  RefreshCw,
  Globe,
  Plus
} from 'lucide-react';
import { LandPlot } from '../types';

interface MapViewProps {
  landPlots: LandPlot[];
  onAddPlot: (plot: LandPlot) => void;
}

export default function MapView({ landPlots, onAddPlot }: MapViewProps) {
  const [selectedPlot, setSelectedPlot] = useState<LandPlot>(landPlots[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [measuring, setMeasuring] = useState(false);
  const [satelliteView, setSatelliteView] = useState(false);

  // Filter land plots based on active zoning state or search queries
  const filteredPlots = landPlots.filter(p => {
    const matchesSearch = p.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.owner.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.zoningType.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesZoning = activeFilter === 'All' || 
                          (activeFilter === 'Residential' && p.zoningType.includes('Residential')) ||
                          (activeFilter === 'Commercial' && p.zoningType.includes('Commercial')) ||
                          (activeFilter === 'Protected' && p.zoningType.includes('Protected')) ||
                          (activeFilter === 'Utility' && p.zoningType.includes('Utility'));

    return matchesSearch && matchesZoning;
  });

  const handlePolygonClick = (plot: LandPlot) => {
    setSelectedPlot(plot);
  };

  const handleAddNewPlot = () => {
    const randomNum = Math.floor(Math.random() * 9000 + 1000);
    // Generate a random polygon location on our SVG container
    const xOffset = Math.floor(Math.random() * 200 + 40);
    const yOffset = Math.floor(Math.random() * 150 + 100);
    
    const newPlot: LandPlot = {
      id: `PLOT-${randomNum}-X`,
      owner: 'New Citizen Subdivision',
      acquisitionDate: 'Just now',
      zoningType: 'Residential R1',
      totalArea: '520 sqm',
      maxHeight: '12 meters',
      usageStatus: 'Vacant',
      status: 'Under Assessment',
      coords: {
        lat: `-1.${Math.floor(Math.random() * 9000 + 1000)}°`,
        lng: `36.${Math.floor(Math.random() * 9000 + 1000)}°`,
        alt: '1,794m'
      },
      svgPath: `M ${xOffset},${yOffset} L ${xOffset+110},${yOffset+10} L ${xOffset+100},${yOffset+90} L ${xOffset-10},${yOffset+80} Z`,
      labelX: xOffset + 40,
      labelY: yOffset + 45,
      colorHex: '#10b981'
    };

    onAddPlot(newPlot);
    setSelectedPlot(newPlot);
  };

  return (
    <div className="max-w-[1200px] mx-auto p-4 md:p-6 space-y-6 animate-fade-in-slide">
      {/* Map Header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-brand-primary flex items-center gap-2">
            <Compass className="w-6 h-6 text-brand-gold animate-spin" style={{ animationDuration: '12s' }} />
            GIS Geospatial Master Map
          </h2>
          <p className="text-xs text-slate-500 mt-1">Explore official regional parcel outlines, altitude contours, active zoning laws, and ownership details inside Kampala East.</p>
        </div>

        {/* Satellite Map Switch HUD */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setSatelliteView(!satelliteView)}
            className={`px-4 py-2 text-[10px] uppercase font-bold tracking-wider rounded-lg border transition-all flex items-center gap-1.5 ${satelliteView ? 'bg-indigo-950 text-white border-indigo-900 shadow' : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-50'}`}
          >
            <Globe className="w-4 h-4 text-brand-gold" />
            {satelliteView ? 'SATELLITE SPECTRUM: LIVE' : 'BLUEPRINT HUD'}
          </button>

          <button
            onClick={handleAddNewPlot}
            className="px-4 py-2 bg-brand-primary hover:bg-brand-primary-container text-white text-[10px] uppercase font-bold tracking-wider rounded-lg shadow-sm flex items-center gap-1 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-brand-gold" />
            Record Subdiv Plot
          </button>
        </div>
      </div>

      {/* Main Map Core Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT HUD: Map CAD Screen Canvas (8 columns) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className={`rounded-xl overflow-hidden shadow-xl border relative ${satelliteView ? 'bg-gradient-to-tr from-slate-950 via-indigo-950 to-slate-900 border-indigo-950 text-white' : 'bg-slate-950 border-slate-950 text-white'}`}>
            
            {/* Overlay background matrix grids */}
            <div className="absolute inset-0 opacity-[0.08] map-grid pointer-events-none"></div>

            {/* Simulated Satellite Overlay Layer */}
            {satelliteView && (
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-500 via-indigo-800 to-black"></div>
            )}

            {/* SVG Interactive Geometries */}
            <div className="relative min-h-[420px] flex items-center justify-center p-4">
              <svg 
                className="w-full h-auto aspect-[600/420] max-h-[420px] max-w-[660px] relative z-10 select-none cursor-pointer"
                viewBox="0 0 600 420"
              >
                {/* Scale Grid Marks */}
                <line x1="50" y1="0" x2="50" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="150" y1="0" x2="150" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="250" y1="0" x2="250" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="350" y1="0" x2="350" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="450" y1="0" x2="450" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="550" y1="0" x2="550" y2="420" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />

                <line x1="0" y1="100" x2="600" y2="100" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="0" y1="200" x2="600" y2="200" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />
                <line x1="0" y1="300" x2="600" y2="300" stroke="rgba(255,255,255,0.02)" strokeDasharray="2 2" />

                {/* Satellite Radar Sweeps */}
                {satelliteView && (
                  <circle cx="300" cy="210" r="140" fill="none" stroke="rgba(14, 165, 233, 0.08)" strokeWidth="1" className="animate-pulse" />
                )}

                {/* Dynamically Render Seeded Plots Polygons */}
                {filteredPlots.map((plot) => {
                  const isSelected = selectedPlot?.id === plot.id;
                  return (
                    <g key={plot.id} onClick={() => handlePolygonClick(plot)}>
                      <polygon
                        points={plot.svgPath.replace(/[M|L|Z]/g, '').trim()}
                        fill={isSelected ? `${plot.colorHex}25` : `${plot.colorHex}08`}
                        stroke={plot.colorHex}
                        strokeWidth={isSelected ? 2.5 : 1.2}
                        className="transition-all hover:fill-white/10"
                      />
                      
                      {/* Anchor vertex dot hubs */}
                      <circle cx={plot.labelX} cy={plot.labelY} r={isSelected ? 4.5 : 2.5} fill={plot.colorHex} />

                      {/* Code Labels */}
                      <text 
                        x={plot.labelX + 8} 
                        y={plot.labelY + 3} 
                        fill={isSelected ? '#fff' : 'rgba(255,255,255,0.5)'} 
                        fontSize="7" 
                        fontWeight={isSelected ? 'bold' : 'normal'}
                        fontFamily="monospace"
                        className="pointer-events-none"
                      >
                        {plot.id}
                      </text>
                    </g>
                  );
                })}

                {/* Master Satellite Legend overlay */}
                <g transform="translate(490, 360)" className="pointer-events-none font-mono">
                  <rect width="100" height="50" rx="3" fill="rgba(0,0,0,0.7)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <text x="10" y="15" fill="#C89B2B" fontSize="7" fontWeight="bold">ZOOM: x18.2</text>
                  <text x="10" y="27" fill="#88c0ff" fontSize="6.5">GPS: KAMPALA-E</text>
                  <text x="10" y="39" fill="#10b981" fontSize="6.5">GSL STABLE</text>
                </g>
              </svg>

              {/* Float telemetry HUD banner */}
              <div className="absolute top-3 left-3 bg-[#030712]/90 border border-white/5 p-2.5 rounded-lg text-[9px] font-mono text-white/70 space-y-1 z-20 shrink-0">
                <span className="text-brand-gold-tint font-bold uppercase tracking-wider block">Real-time Telemetry Node:</span>
                <p>LAT: <span className="text-[#88c0ff]">{selectedPlot?.coords.lat}</span></p>
                <p>LNG: <span className="text-[#88c0ff]">{selectedPlot?.coords.lng}</span></p>
                <p>ALT: <span className="text-emerald-400">{selectedPlot?.coords.alt}</span></p>
              </div>

              {/* Interactive map action utilities overlay */}
              <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
                <button 
                  onClick={() => {
                    setMeasuring(true);
                    setTimeout(() => setMeasuring(false), 1500);
                  }}
                  className="p-2 bg-slate-900/90 hover:bg-slate-800 text-white rounded border border-white/10"
                  title="Measure tool"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Map CAD status coordinates bottom row */}
            <div className="bg-slate-950 p-3 px-5 border-t border-white/5 flex flex-wrap justify-between items-center text-[9px] font-mono text-white/50">
              <span className="flex items-center gap-1.5 text-[#fbbf24]">
                <Activity className="w-3.5 h-3.5 animate-pulse" /> Master GRID coordinate mapping operational
              </span>
              <span>GRID-CELL: 4421-B-SEC_7</span>
              <span>GPS OFFSET: 0.0031 G-SECTOR</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Land Plot detailed specs sidebar (4 columns) */}
        <div className="lg:col-span-4 flex flex-col space-y-6">
          
          {/* Active zoning filters */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#465d94] mb-2.5">Zoning Overlay Filters</span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { name: 'All', count: landPlots.length },
                { name: 'Residential', count: landPlots.filter(p => p.zoningType.includes('Residential')).length },
                { name: 'Commercial', count: landPlots.filter(p => p.zoningType.includes('Commercial')).length },
                { name: 'Protected', count: landPlots.filter(p => p.zoningType.includes('Protected')).length }
              ].map((f) => (
                <button
                  key={f.name}
                  onClick={() => setActiveFilter(f.name)}
                  className={`py-1.5 px-2.5 text-[10.5px] rounded border font-semibold flex justify-between items-center transition-all ${activeFilter === f.name ? 'bg-brand-primary text-white border-brand-primary font-bold shadow-sm' : 'bg-[#f7f9fc] text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                >
                  <span className="truncate">{f.name}</span>
                  <span className={`text-[9px] font-mono leading-none py-0.5 px-1 rounded ${activeFilter === f.name ? 'bg-white text-brand-primary font-extrabold' : 'bg-slate-200 text-slate-600'}`}>{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Plot Info Display Specs */}
          {selectedPlot ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              
              {/* Dynamic Parcel status indicator header */}
              <div className="border-b border-slate-150 pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-[#8b5cf6] uppercase tracking-wider font-mono bg-[#8b5cf6]/10 px-2.5 py-1 rounded">
                    {selectedPlot.id}
                  </span>
                  <h4 className="text-xs text-slate-500 font-bold tracking-tight uppercase tracking-wider mt-1.5">Selected Land Parcel</h4>
                </div>

                <div className="text-right">
                  <span className="inline-flex h-2.5 w-2.5 relative mr-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-600 font-bold lowercase">active GIS</span>
                </div>
              </div>

              {/* Owner and Registry details cards */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Registered Landlord</span>
                  <p className="font-bold text-brand-primary">{selectedPlot.owner}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-block block">Zoning Definition</span>
                    <p className="font-semibold text-slate-700">{selectedPlot.zoningType}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-block block">Design Area Size</span>
                    <p className="font-mono text-slate-700 font-semibold">{selectedPlot.totalArea}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pb-1">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-block block">Registered Date</span>
                    <p className="font-semibold text-slate-700">{selectedPlot.acquisitionDate}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-block block font-mono">Max Height limit</span>
                    <p className="font-semibold text-slate-700 font-mono">{selectedPlot.maxHeight}</p>
                  </div>
                </div>

                {/* Coordinate metadata coordinates */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-150 font-mono text-[10px] text-slate-600 space-y-1.5">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block font-sans">Geospatial Benchmarks</span>
                  <div className="flex justify-between">
                    <span>Altitude Index:</span>
                    <span className="text-brand-primary font-bold">{selectedPlot.coords.alt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Primary LAT:</span>
                    <span className="text-slate-800">{selectedPlot.coords.lat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Secondary LNG:</span>
                    <span className="text-slate-800">{selectedPlot.coords.lng}</span>
                  </div>
                </div>

                {/* Validated stamp widget banner */}
                <div className="p-3 bg-brand-primary-container text-white rounded-lg flex items-center gap-3 border border-white/5 shadow-sm">
                  <ShieldCheck className="w-7 h-7 text-brand-gold-tint shrink-0" />
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold">Land Registry Seal</span>
                    <p className="text-[10.5px] font-semibold text-brand-gold-tint">{selectedPlot.status}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-slate-400">
              <Info className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-xs">Click on any plot vector inside the GIS blueprint to load official registration and owner files here.</p>
            </div>
          )}

          {/* Quick Registry search results for fast navigation */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#465d94]">Registry Subdivisions Search</span>
            
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Find owner or segment ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f7f9fc] border border-slate-200 rounded p-1.5 pl-8 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
              />
            </div>

            <div className="space-y-1 max-h-[140px] overflow-y-auto custom-scrollbar">
              {filteredPlots.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => setSelectedPlot(pt)}
                  className={`w-full text-left p-2 rounded text-[10px] flex justify-between items-center hover:bg-slate-50 transition-colors ${selectedPlot?.id === pt.id ? 'bg-slate-100 font-bold' : ''}`}
                >
                  <div>
                    <span className="font-mono text-slate-800">{pt.id}</span>
                    <span className="text-slate-400 block truncate max-w-[150px]">{pt.owner}</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-semibold font-sans bg-slate-200 text-slate-600 truncate max-w-[90px]">{pt.zoningType}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
