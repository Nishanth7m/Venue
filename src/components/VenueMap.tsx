import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, Navigation as NavIcon, Zap, Map as MapIcon, Bath, Utensils, DoorOpen, RefreshCcw } from 'lucide-react';
import { getSmartRoute } from '../engine/smartAI';

interface VenueMapProps {
  zones: any;
  destinationPreset?: string;
}

export function VenueMap({ zones, destinationPreset }: VenueMapProps) {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (destinationPreset) {
      if (destinationPreset === 'seat') setSelectedZone('sectionB');
      else if (destinationPreset === 'food') setSelectedZone('foodF3');
      else if (destinationPreset === 'restroom') setSelectedZone('restR1');
      else if (destinationPreset === 'exit') setSelectedZone('gateSouth');
      setShowRoute(true);
    }
  }, [destinationPreset]);

  // Color mapping based on capacity
  const getZoneColor = (capacity: number) => {
    if (capacity > 75) return '#EF4444'; // Red
    if (capacity > 50) return '#F59E0B'; // Amber
    return '#22C55E'; // Green
  };

  const getZoneStroke = (capacity: number) => {
    if (capacity > 75) return 'rgba(239, 68, 68, 0.5)';
    return 'none';
  };

  const zonesData = zones || {};

  // Zone coordinate lookup for path drawing
  const zoneCoords: Record<string, string> = {
    gateNorth: "200 50",
    gateSouth: "200 450",
    gateEast: "350 250",
    gateWest: "50 250",
    foodF1: "150 100",
    foodF2: "250 100",
    foodF3: "150 400",
    foodF4: "250 400",
    restR1: "80 250",
    restR2: "320 250",
    sectionA: "200 130",
    sectionB: "310 250",
  };

  const routingTip = useMemo(() => {
    if (!selectedZone) return '';
    const capacities = Object.fromEntries(
      Object.entries(zonesData).map(([k, v]: any) => [k, v.capacity])
    );
    return getSmartRoute('Current Location', zonesData[selectedZone]?.name || selectedZone, capacities);
  }, [selectedZone, zonesData]);

  const handleZoneClick = (id: string) => {
    setSelectedZone(id);
    setShowRoute(false);
  };

  const currentZoneInfo = selectedZone ? zonesData[selectedZone] : null;

  const handleCalculatePath = () => {
    setIsCalculating(true);
    setShowRoute(false);
    setTimeout(() => {
      setIsCalculating(false);
      setShowRoute(true);
    }, 800);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-bg-primary text-text-primary animate-fade-in shadow-inner">
      {/* Top Header */}
      <div className="h-[60px] border-b border-border-dim flex items-center justify-between px-4 bg-bg-card shrink-0">
        <div className="flex items-center gap-2 font-bold text-sm tracking-tighter uppercase italic">
          <div className="p-1 bg-accent-blue/10 rounded border border-accent-blue/20">
            <MapIcon size={16} className="text-accent-blue" />
          </div>
          SPATIAL OVERVIEW
        </div>
        <div className="flex items-center gap-1">
           <span className="text-[10px] font-bold text-accent-green uppercase tracking-widest bg-accent-green/10 px-2 py-0.5 rounded border border-accent-green/20">Live</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-4">
        {/* Prediction Banner */}
        <AnimatePresence>
          {Object.values(zonesData).some((z: any) => z.type === 'gate' && z.capacity > 75) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-accent-amber/10 border border-accent-amber/30 rounded-xl p-3 flex items-center gap-3 overflow-hidden shrink-0"
            >
              <Zap size={14} className="text-accent-amber animate-pulse" />
              <p className="text-[10px] font-bold text-accent-amber uppercase tracking-tight">
                AI SENSOR ALERT: GATE NORTH ANOMALY PREDICTED IN T-4:00
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SVG Map Container */}
        <div className="relative aspect-[4/5] max-h-[400px] w-full bg-bg-card rounded-2xl border border-border-dim shadow-inner overflow-hidden flex items-center justify-center p-4 technical-border shrink-0">
          <svg viewBox="0 0 400 500" className="w-full h-full">
          {/* Field / Pitch */}
          <rect x="100" y="150" width="200" height="200" rx="100" fill="#1b4332" />
          <ellipse cx="200" cy="250" rx="80" ry="80" fill="none" stroke="white" strokeWidth="1" strokeOpacity="0.3" />
          <line x1="120" y1="250" x2="280" y2="250" stroke="white" strokeWidth="1" strokeOpacity="0.3" />

          {/* Seating Sections */}
          {/* Section A (Top) */}
          <path 
            d="M 120 120 Q 200 80 280 120 L 300 100 Q 200 50 100 100 Z" 
            fill={getZoneColor(zonesData.sectionA?.capacity || 0)} 
            className="cursor-pointer hover:opacity-80 transition-all"
            onClick={() => handleZoneClick('sectionA')}
          />
          {/* Section B (Right) */}
          <path 
            d="M 320 170 Q 360 250 320 330 L 340 350 Q 390 250 340 150 Z" 
            fill={getZoneColor(zonesData.sectionB?.capacity || 0)}
            className="cursor-pointer hover:opacity-80 transition-all"
            onClick={() => handleZoneClick('sectionB')}
          />
          {/* Section C (Bottom) */}
          <path 
            d="M 120 380 Q 200 420 280 380 L 300 400 Q 200 450 100 400 Z" 
            fill={getZoneColor(zonesData.sectionC?.capacity || 0)}
            className="cursor-pointer hover:opacity-80 transition-all"
            onClick={() => handleZoneClick('sectionC')}
          />
          {/* Section D (Left) */}
          <path 
            d="M 80 170 Q 40 250 80 330 L 60 350 Q 10 250 60 150 Z" 
            fill={getZoneColor(zonesData.sectionD?.capacity || 0)}
            className="cursor-pointer hover:opacity-80 transition-all"
            onClick={() => handleZoneClick('sectionD')}
          />

          {/* Gates */}
          <rect x="180" y="40" width="40" height="15" rx="2" fill={getZoneColor(zonesData.gateNorth?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick('gateNorth')} />
          <text x="180" y="32" fontSize="8" fill="white" className="pointer-events-none">GATE N</text>

          <rect x="180" y="445" width="40" height="15" rx="2" fill={getZoneColor(zonesData.gateSouth?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick('gateSouth')} />
          <text x="180" y="475" fontSize="8" fill="white" className="pointer-events-none">GATE S</text>

          <rect x="375" y="230" width="15" height="40" rx="2" fill={getZoneColor(zonesData.gateEast?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick('gateEast')} />
          <text x="365" y="225" fontSize="8" fill="white" className="pointer-events-none text-right">GATE E</text>

          <rect x="10" y="230" width="15" height="40" rx="2" fill={getZoneColor(zonesData.gateWest?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick('gateWest')} />
          <text x="10" y="225" fontSize="8" fill="white" className="pointer-events-none">GATE W</text>

          {/* Food Stalls (Squares) */}
          {['F1', 'F2', 'F3', 'F4'].map((f, i) => (
             <rect key={f} x={100 + i*60} y={110} width="12" height="12" rx="2" fill={getZoneColor(zonesData[`food${f}`]?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick(`food${f}`)} />
          ))}
          {['F5', 'F6', 'F7', 'F8'].map((f, i) => (
             <rect key={f} x={100 + i*60} y={380} width="12" height="12" rx="2" fill={getZoneColor(zonesData[`food${f}`]?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick(`food${f}`)} />
          ))}

          {/* Restrooms (Circles) */}
          {[1, 2, 3].map((r, i) => (
             <circle key={r} cx={70} cy={150 + i*100} r="6" fill={getZoneColor(zonesData[`restR${r}`]?.capacity || 0)} className="cursor-pointer" onClick={() => handleZoneClick(`restR${r}`)} />
          ))}

          {/* Animated pulsing red circle on alert zone */}
          <circle cx="200" cy="50" r="15" fill="none" stroke="#EF4444" strokeWidth="2" strokeOpacity="0.6">
            <animate attributeName="r" from="10" to="25" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
          </circle>

          {/* Fan location dot (Section B approx) */}
          <circle cx="330" cy="250" r="6" fill="#3B82F6">
             <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
          </circle>
          <text x="340" y="255" fontSize="10" fill="#3B82F6" fontWeight="bold">YOU</text>

          {/* Route path */}
          {showRoute && selectedZone && zoneCoords[selectedZone] && (
            <motion.path
              key={selectedZone}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              d={`M 330 250 L ${zoneCoords[selectedZone]}`} // Simple straight line to target for now
              fill="none"
              stroke="#3B82F6"
              strokeWidth="4"
              strokeDasharray="10,5"
              className="animate-[path_2s_linear_infinite]"
            />
          )}
        </svg>
      </div>

      {/* Legend Overlay */}
      <div className="absolute top-4 right-4 bg-bg-card/80 border border-white/10 rounded-lg p-2 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tight">
            <div className="w-2 h-2 rounded-full bg-accent-green" /> Low
          </div>
          <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tight">
            <div className="w-2 h-2 rounded-full bg-accent-amber" /> Moderate
          </div>
          <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tight">
             <div className="w-2 h-2 rounded-full bg-accent-red" /> High
          </div>
        </div>
      </div>

      {/* Info Card Overlay */}
      <AnimatePresence>
        {selectedZone && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-bg-card rounded-2xl p-4 shadow-2xl border border-border-dim"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent-blue/10 rounded-lg text-accent-blue border border-accent-blue/20">
                   {currentZoneInfo?.type === 'gate' && <DoorOpen size={18} />}
                   {currentZoneInfo?.type === 'food' && <Utensils size={18} />}
                   {currentZoneInfo?.type === 'restroom' && <Bath size={18} />}
                   {currentZoneInfo?.type === 'seating' && <MapIcon size={18} />}
                </div>
                <div>
                   <h3 className="font-bold text-sm uppercase tracking-tight">{currentZoneInfo?.name || selectedZone}</h3>
                   <span className="text-[9px] uppercase text-text-secondary tracking-[0.2em]">{currentZoneInfo?.type} MONITOR</span>
                </div>
              </div>
              <div className="text-right">
                 <div className="flex items-center gap-1.5 justify-end">
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: getZoneColor(currentZoneInfo?.capacity || 0) }} />
                    <span className="text-lg font-mono font-black tabular">{currentZoneInfo?.capacity || 0}%</span>
                 </div>
                 <p className="text-[9px] text-text-secondary uppercase font-bold tracking-tighter">Utilization</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
               <div className="flex items-center justify-between text-[10px] bg-white/5 p-2 rounded border border-white/5">
                  <span className="text-text-secondary uppercase font-bold tracking-widest">Est. Latency</span>
                  <span className="font-bold text-accent-amber font-mono">{(currentZoneInfo?.capacity || 0) > 75 ? '12:44 MIN' : (currentZoneInfo?.capacity || 0) > 50 ? '05:22 MIN' : '< 02:00 MIN'}</span>
               </div>
               
               <div className="p-3 bg-bg-primary rounded-xl border border-border-dim flex gap-3 text-[10px] leading-relaxed text-text-secondary relative overflow-hidden">
                  <div className="absolute top-0 left-0 h-full w-1 bg-accent-blue/50" />
                  <Zap size={14} className="text-accent-blue shrink-0 mt-0.5" />
                  <p className="uppercase tracking-tight">{routingTip}</p>
               </div>

               <button 
                 onClick={handleCalculatePath}
                 disabled={isCalculating}
                 aria-label={isCalculating ? "Calculating optimized path" : "Calculate Optimized Path"}
                 className="w-full py-4 bg-accent-blue text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-accent-blue/20 disabled:opacity-70 disabled:cursor-wait"
               >
                 {isCalculating ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                         <RefreshCcw size={14} />
                      </motion.div>
                      Optimizing Path...
                    </>
                 ) : (
                    <>
                      <NavIcon size={14} /> Calculate Optimized Path
                    </>
                 )}
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes path {
          0% { stroke-dashoffset: 15; }
          100% { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}
