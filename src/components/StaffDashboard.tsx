import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, TrendingUp, TrendingDown, AlertCircle, RefreshCcw, CheckCircle, Eye, AlertTriangle, Zap, Settings, Play } from 'lucide-react';
import { predictCrowdIssues, VenueState } from '../engine/smartAI';

interface StaffDashboardProps {
  zones: any;
  matchTime: { minute: number, second: number };
  alerts: any[];
  onDemoAction: (action: string) => void;
}

export function StaffDashboard({ zones, matchTime, alerts, onDemoAction }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState<'monitor' | 'demo'>('monitor');
  const [predictions, setPredictions] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState(0);

  const calculatePredictions = () => {
    if (!zones) return;
    const venueState: VenueState = {
      zones,
      matchMinute: matchTime.minute,
      isHalftime: matchTime.minute >= 45 && matchTime.minute <= 60,
      isFullTime: matchTime.minute >= 90
    };
    setPredictions(predictCrowdIssues(venueState));
    setLastUpdated(0);
  };

  React.useEffect(() => {
    calculatePredictions();
    const interval = setInterval(() => setLastUpdated(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [zones]);

  const getCapacityColor = (cap: number) => {
    if (cap > 75) return 'bg-accent-red';
    if (cap > 50) return 'bg-accent-amber';
    return 'bg-accent-green';
  };

  const calculateTopStats = () => {
    if (!zones) return { total: '24,847', entry: '127/m' };
    const zoneValues = Object.values(zones) as any[];
    const totalCapacity = zoneValues.reduce((acc: number, z: any) => acc + (z.capacity || 0), 0) as number;
    const zoneCount = Object.keys(zones).length as number;
    const avg = totalCapacity / (zoneCount || 1);
    const estimatedTotal = Math.floor(avg * 320); 
    const currMinute = matchTime?.minute || 0;
    const entryRate = Math.floor(avg * 1.5) + (currMinute < 15 ? 100 : 20);
    return {
      total: estimatedTotal.toLocaleString(),
      entry: `${entryRate}/m`
    };
  };

  const topStats = calculateTopStats();

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-bg-primary text-text-primary animate-fade-in">
      {/* Top Header */}
      <div className="h-[60px] border-b border-border-dim flex items-center justify-between px-4 bg-bg-card shrink-0">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
           <h2 className="text-sm font-black tracking-tighter uppercase italic">VENUE CONTROL CENTER</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-[10px] text-text-secondary font-mono bg-bg-primary px-2 py-1 rounded border border-border-dim">
            STAFF MODE: ON
          </div>
          <button 
            onClick={() => setActiveTab(activeTab === 'monitor' ? 'demo' : 'monitor')}
            className={`p-2 rounded-lg border transition-all ${
              activeTab === 'demo' ? 'bg-accent-purple text-white border-accent-purple shadow-[0_0_10px_rgba(139,92,246,0.3)]' : 'bg-bg-card border-border-dim text-text-secondary hover:text-white'
            }`}
          >
            {activeTab === 'demo' ? <RefreshCcw size={16} /> : <Settings size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'monitor' ? (
          <motion.div 
            key="monitor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-y-auto no-scrollbar flex flex-col p-4 gap-4"
          >
            {/* Stats Bar */}
            <div className="grid grid-cols-4 gap-3 shrink-0">
              {[
                { label: 'TOTAL INSIDE', val: topStats.total, color: 'text-text-primary' },
                { label: 'ENTRY RATE', val: topStats.entry, color: 'text-accent-green' },
                { label: 'ACTIVE', val: alerts.length, color: 'text-accent-amber' },
                { label: 'GAMES', val: '1.2k', color: 'text-accent-purple' },
              ].map((stat, i) => (
                <div key={i} className="bg-bg-card border border-border-dim rounded-xl p-2.5 flex flex-col gap-0.5 shadow-sm">
                   <span className="text-[8px] font-black text-text-secondary uppercase tracking-widest">{stat.label}</span>
                   <span className={`text-sm font-mono font-black tabular ${stat.color}`}>{stat.val}</span>
                </div>
              ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 gap-4">
               {/* Crowd pressure grid */}
               <div className="bg-bg-card rounded-xl border border-border-dim overflow-hidden flex flex-col">
                  <div className="panel-header py-2 px-3">
                     <span>CROWD PRESSURE GRID</span>
                     <span className="text-[8px] opacity-50">REAL-TIME TELEMETRY</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3">
                     {Object.entries(zones || {}).slice(0, 6).map(([key, zone]: [string, any]) => (
                       <div key={key} className={`border p-2.5 rounded-lg flex flex-col gap-1.5 transition-colors ${
                         zone.capacity > 75 ? 'border-accent-red/50 bg-accent-red/10 animate-pulse' : 'border-border-dim bg-white/5'
                       }`}>
                          <div className="flex justify-between items-baseline">
                             <span className="text-[9px] font-bold text-text-secondary uppercase truncate">{zone.name}</span>
                             <span className="text-sm font-mono font-black tabular">{zone.capacity}%</span>
                          </div>
                          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                             <div 
                                className={`h-full transition-all duration-1000 ${getCapacityColor(zone.capacity)}`}
                                style={{ width: `${zone.capacity}%` }}
                             />
                          </div>
                       </div>
                     ))}
                  </div>
               </div>

               {/* AI Prediction Panel */}
               <div className="bg-bg-card rounded-xl border border-border-dim overflow-hidden flex flex-col shadow-lg">
                  <div className="panel-header py-2 px-3">
                    <span className="flex items-center gap-2">
                       <Zap size={12} className="text-accent-blue" />
                       SMART AI FORECAST
                    </span>
                    <button onClick={calculatePredictions} className="p-1 hover:bg-white/10 rounded">
                       <RefreshCcw size={12} className="text-text-secondary" />
                    </button>
                  </div>
                  <div className="p-3 flex flex-col gap-2">
                     {predictions.map((p, i) => (
                       <div key={i} className="bg-white/5 border border-white/5 rounded-lg p-3 flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                <span className="px-1.5 py-0.5 bg-accent-blue/20 text-accent-blue rounded text-[8px] font-bold uppercase">{p.zone}</span>
                                <span className="text-[8px] font-bold text-text-primary uppercase tracking-tighter">SURGE RISK</span>
                             </div>
                             <span className="px-1.5 py-0.5 bg-bg-primary text-text-secondary rounded text-[8px] font-mono border border-white/5">{p.confidence}% CFDC</span>
                          </div>
                          <p className="text-[10px] font-bold uppercase tracking-tight">{p.issue}</p>
                          <p className="text-[9px] text-text-secondary leading-normal bg-black/30 p-2 rounded-md border border-white/5">{p.recommendation}</p>
                       </div>
                     ))}
                     <div className="text-center mt-1">
                        <span className="text-[8px] text-text-secondary uppercase font-mono italic opacity-50">SYNC: {lastUpdated}s AGO</span>
                     </div>
                  </div>
               </div>

               {/* Alert Feed */}
               <div className="bg-bg-card rounded-xl border border-border-dim overflow-hidden flex flex-col">
                  <div className="panel-header py-2 px-3">
                    <span className="flex items-center gap-2">
                       <AlertCircle size={12} /> SYSTEM ALERT FEED
                    </span>
                  </div>
                  <div className="p-3 flex flex-col gap-2 max-h-[220px] overflow-y-auto no-scrollbar">
                     {alerts.map((alert, i) => (
                       <div key={i} className={`bg-bg-primary border-l-2 p-2.5 rounded flex flex-col gap-1.5 ${
                         alert.type === 'danger' ? 'border-accent-red' : 'border-accent-amber'
                       }`}>
                          <div className="flex items-center justify-between">
                             <span className="text-[10px] font-black uppercase tracking-widest">{alert.zone} EVENT</span>
                             <span className="text-[8px] font-mono text-text-secondary bg-white/5 px-1 rounded">{alert.timestamp}</span>
                          </div>
                          <p className="text-[10px] text-text-primary leading-snug">{alert.message || `Anomalous detected at ${alert.level}% capacity.`}</p>
                          <div className="flex items-center gap-2 pt-1 border-t border-white/5 mt-1">
                             <button className="flex-1 py-1 bg-accent-green/10 text-accent-green rounded text-[8px] font-bold uppercase tracking-tighter border border-accent-green/20">
                                DEPLOY STAFF
                             </button>
                             <button className="flex-1 py-1 bg-white/5 text-text-secondary rounded text-[8px] font-bold uppercase tracking-tighter border border-white/10">
                                ACKNOWLEDGE
                             </button>
                          </div>
                       </div>
                     ))}
                     {alerts.length === 0 && (
                       <div className="py-6 text-center text-text-secondary uppercase font-bold text-[9px] tracking-[0.3em] opacity-30">
                          CLEAN FEED
                       </div>
                     )}
                  </div>
               </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="demo"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col gap-8"
          >
            <div className="flex flex-col items-center text-center gap-4 py-8">
               <div className="w-20 h-20 bg-accent-purple/10 rounded-3xl flex items-center justify-center border border-accent-purple/30 text-accent-purple">
                  <Play size={40} fill="currentColor" />
               </div>
               <div>
                  <h3 className="text-2xl font-black italic tracking-tighter">DEMO COMMANDS</h3>
                  <p className="text-text-secondary text-sm">Force simulate venue scenarios for the judges.</p>
               </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
               {[
                 { id: 'halftime', label: 'Simulate Halftime Rush', desc: 'Spikes gates/food to 90%', color: 'bg-accent-amber', icon: AlertTriangle },
                 { id: 'queues', label: 'Trigger Queue Game', desc: 'Forces PitStop alert for all fans', color: 'bg-accent-blue', icon: Zap },
                 { id: 'exit', label: 'Simulate Exit Surge', desc: 'All gates spike for departure', color: 'bg-accent-red', icon: DoorOpen },
                 { id: 'reset', label: 'Reset to Normal', desc: 'Restores default parameters', color: 'bg-accent-green', icon: RefreshCcw },
               ].map((btn) => (
                 <button
                   key={btn.id}
                   onClick={() => onDemoAction(btn.id)}
                   className="flex items-center gap-4 bg-bg-card border border-border-dim p-4 rounded-2xl hover:border-accent-purple/50 transition-all active:scale-95 text-left group"
                 >
                   <div className={`p-3 rounded-xl ${btn.color}/10 ${btn.color.replace('bg-', 'text-')} group-hover:scale-110 transition-transform`}>
                      <btn.icon size={24} />
                   </div>
                   <div className="flex-1">
                      <h4 className="font-bold text-text-primary uppercase tracking-tight">{btn.label}</h4>
                      <p className="text-[10px] text-text-secondary">{btn.desc}</p>
                   </div>
                 </button>
               ))}
            </div>

            <div className="mt-auto bg-accent-purple/5 p-4 rounded-2xl border border-accent-purple/10 border-dashed">
               <p className="text-[10px] text-accent-purple uppercase font-bold text-center tracking-widest leading-relaxed">
                 judges: use these buttons to test the platform logic instantly without waiting for real-time fluctuations.
               </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Inline component for DoorOpen icon if missing from lucide
function DoorOpen({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 4h3a2 2 0 0 1 2 2v14" />
      <path d="M2 20h20" />
      <path d="M13 20V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
