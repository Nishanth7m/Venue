import React, { useEffect, useState, useMemo, memo } from 'react';
import { motion } from 'motion/react';
import { User, Coins, MessageSquareCode, Bell, Zap, Sparkles, LogOut, Search, Send } from 'lucide-react';
import { predictCrowdIssues, VenueState } from '../engine/smartAI';
import { getAIMatchAdvice, getStadiaInsights } from '../services/GeminiService';
import { QUICK_ACTIONS } from '../constants';

// --- Sub-components for Efficiency ---

const AIStatusPanel = memo(({ state, text }: { state: string, text: string }) => (
  <div className="bg-bg-card rounded-xl border border-border-dim overflow-hidden shadow-lg flex flex-col">
    <div className="panel-header py-2 px-3">
       <span className="flex items-center gap-2">
          <Zap size={12} className="text-accent-blue" /> 
          System Analysis
       </span>
       <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
          state === 'danger' ? 'bg-accent-red/20 text-accent-red' :
          state === 'warning' ? 'bg-accent-amber/20 text-accent-amber' :
          'bg-accent-green/20 text-accent-green'
       }`}>
          {state === 'normal' ? 'NOMINAL' : state === 'warning' ? 'CAUTION' : 'CRITICAL'}
       </span>
    </div>
    <div className="p-3">
      <p className="text-xs leading-relaxed text-text-primary font-medium">{text}</p>
    </div>
  </div>
));

const MatchGuruPanel = memo(({ advice }: { advice: string }) => (
  <div className="bg-bg-card rounded-xl border border-border-dim flex flex-col min-h-0">
    <div className="panel-header py-2 px-3 flex items-center justify-between">
       <span className="flex items-center gap-2">
          <Sparkles size={12} className="text-accent-amber" /> 
          <span className="uppercase tracking-widest font-black text-[10px]">AI Match Guru</span>
       </span>
    </div>
    <div className="p-4 flex items-center gap-3">
       <div className="w-8 h-8 rounded-full bg-accent-amber/10 flex items-center justify-center shrink-0 border border-accent-amber/20">
          <Sparkles size={16} className="text-accent-amber" />
       </div>
       <p className="text-[11px] font-medium leading-tight italic text-accent-amber/90 tracking-tight line-clamp-2">
         "{advice}"
       </p>
    </div>
  </div>
));

const LiveAlertsFeed = memo(({ alerts }: { alerts: any[] }) => (
  <div className="bg-bg-card rounded-xl border border-border-dim flex flex-col min-h-0">
    <div className="panel-header py-2 px-3">
       <span className="flex items-center gap-2">
          <Bell size={12} /> Live Event Feed
       </span>
    </div>
    <div className="overflow-y-auto p-3 flex flex-col gap-2 max-h-[160px] no-scrollbar">
       {alerts.length > 0 ? alerts.map((alert, i) => (
         <div key={i} className={`p-2 rounded-lg border-l-2 text-xs flex flex-col gap-0.5 ${
           alert.type === 'danger' ? 'bg-accent-red/5 border-accent-red' : 'bg-accent-amber/5 border-accent-amber'
         }`}>
            <div className="flex justify-between items-baseline">
              <span className="font-bold uppercase text-[9px]">{alert.zone}</span>
              <span className="text-[8px] font-mono opacity-50">{alert.timestamp}</span>
            </div>
            <p className="opacity-90">{alert.message || `Capacity: ${alert.level}%`}</p>
         </div>
       )) : (
         <div className="py-8 flex items-center justify-center text-[10px] text-text-secondary uppercase font-bold tracking-[0.2em] opacity-40">
            Buffer Empty
         </div>
       )}
    </div>
  </div>
));

// --- Main Component ---

interface HomeScreenProps {
  name: string;
  points: number;
  matchTime: { minute: number, second: number };
  zones: any;
  onNavigate: (presetId: string) => void;
  latestAlerts: any[];
  userPhoto?: string | null;
  onLogout: () => void;
}

export function HomeScreen({ name, points, matchTime, zones, onNavigate, latestAlerts, userPhoto, onLogout }: HomeScreenProps) {
  const [aiMessage, setAiMessage] = useState({ state: 'normal', text: 'Analyzing venue conditions...' });
  const [guruAdvice, setGuruAdvice] = useState('Consulting the AI Match Guru...');
  const [conciergeQuery, setConciergeQuery] = useState('');
  const [conciergeResponse, setConciergeResponse] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const venueState: VenueState = useMemo(() => ({
    zones,
    matchMinute: matchTime.minute,
    isHalftime: matchTime.minute >= 45 && matchTime.minute <= 60,
    isFullTime: matchTime.minute >= 90
  }), [zones, matchTime.minute]);

  useEffect(() => {
    // Only fetch advice when the minute changes or on mount
    const fetchAdvice = async () => {
      const status = aiMessage.text;
      const advice = await getAIMatchAdvice(`IPL: MI vs CSK at minute ${matchTime.minute}`, status);
      setGuruAdvice(advice);
    };
    
    // Initial fetch after a delay, then it only refetches when matchTime.minute changes
    const timer = setTimeout(fetchAdvice, 5000);
    return () => clearTimeout(timer);
    // Removed aiMessage.text from dependencies to reduce frequency
  }, [matchTime.minute]);

  useEffect(() => {
    if (!zones) return;
    const predictions = predictCrowdIssues(venueState);
    if (predictions.length > 0) {
      const top = predictions[0];
      let state = 'normal';
      if (top.confidence > 80) state = 'danger';
      else if (top.confidence > 70) state = 'warning';
      setAiMessage({ state, text: top.issue + " " + top.recommendation });
    }
  }, [venueState, zones]);

  const handleConciergeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergeQuery.trim()) return;
    setIsSearching(true);
    const response = await getStadiaInsights("Wankhede Stadium", conciergeQuery);
    setConciergeResponse(response || "I couldn't find information on that.");
    setIsSearching(false);
    setConciergeQuery('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden animate-fade-in bg-bg-primary">
      {/* Top Header */}
      <header className="h-[60px] border-b border-border-dim flex items-center justify-between px-4 bg-bg-card shrink-0 z-10">
        <div className="flex items-center gap-2 font-bold text-sm tracking-tighter uppercase italic">
          <div className="p-1 bg-accent-blue/10 rounded border border-accent-blue/20">
            <MessageSquareCode size={16} className="text-accent-blue" aria-hidden="true" />
          </div>
          <span className="bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">VENUEIQ</span>
        </div>
        <div className="bg-accent-red/10 border border-accent-red/30 px-3 py-1 rounded-full flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-accent-red rounded-full animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
           <span className="text-[10px] font-bold text-accent-red tabular-nums uppercase">
             LIVE • {matchTime.minute}:{String(matchTime.second).padStart(2, '0')}
           </span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-4">
        {/* Profile Stats Bar */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <section className="bg-bg-card border border-border-dim rounded-xl p-3 flex flex-col gap-1 relative overflow-hidden group hover:border-accent-blue/30 transition-colors">
             <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                <User size={12} className="text-accent-blue" aria-hidden="true" /> Fan Identity
             </div>
             <div className="flex items-center gap-2">
                {userPhoto && (
                  <img src={userPhoto} alt={`${name}'s Profile`} className="w-6 h-6 rounded-full border border-accent-blue/30" referrerPolicy="no-referrer" />
                )}
                <span className="text-sm font-bold truncate">{name}</span>
             </div>
             <span className="text-[9px] text-text-secondary font-mono tracking-tighter">SEC B • R12 • S4</span>
             <button 
               onClick={onLogout}
               aria-label="Logout"
               className="absolute top-2 right-2 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity hover:text-accent-red focus:opacity-100"
             >
               <LogOut size={12} aria-hidden="true" />
             </button>
          </section>
          
          <section className="bg-bg-card border border-border-dim rounded-xl p-3 flex flex-col justify-center gap-1 hover:border-accent-amber/30 transition-colors">
             <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                <Coins size={12} className="text-accent-amber" aria-hidden="true" /> Credits
             </div>
             <div className="flex items-baseline gap-1">
                <span className="text-lg font-mono font-black text-accent-amber tabular-nums">{points}</span>
                <span className="text-[9px] text-text-secondary">PTS</span>
             </div>
          </section>
        </div>

        <AIStatusPanel state={aiMessage.state} text={aiMessage.text} />

        <nav className="grid grid-cols-4 gap-2" aria-label="Quick Navigation">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              aria-label={`Navigate to ${action.label}`}
              className="bg-bg-card p-3 rounded-xl border border-border-dim flex flex-col items-center gap-2 hover:bg-bg-card-hover active:scale-95 transition-all text-center focus-ring group"
            >
              <div className={`${action.color} opacity-80 group-hover:scale-110 transition-transform`} aria-hidden="true">
                <action.icon size={18} />
              </div>
              <span className="text-[8px] font-black text-text-secondary uppercase tracking-tighter">{action.label}</span>
            </button>
          ))}
        </nav>

        <MatchGuruPanel advice={guruAdvice} />

        {/* AI Concierge Search */}
        <section className="bg-bg-card rounded-xl border border-border-dim p-1 flex flex-col overflow-hidden">
          <form onSubmit={handleConciergeSearch} className="flex items-center p-2 gap-2 bg-white/5 rounded-lg border border-white/5 focus-within:border-accent-blue/30 transition-colors">
            <Search size={14} className="text-text-secondary ml-1" aria-hidden="true" />
            <input 
              type="text" 
              placeholder="Ask AI Concierge (e.g. Where is Gate 4?)" 
              className="flex-1 bg-transparent border-none text-[10px] focus:ring-0 text-text-primary placeholder:text-text-secondary/50"
              value={conciergeQuery}
              onChange={(e) => setConciergeQuery(e.target.value)}
              aria-label="Ask AI Concierge"
            />
            <button 
              type="submit" 
              disabled={isSearching}
              className="p-1 text-accent-blue disabled:opacity-50 hover:bg-accent-blue/10 rounded"
              aria-label="Send Query"
            >
              {isSearching ? <Zap size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </form>
          {conciergeResponse && (
            <div className="p-3 text-[10px] leading-relaxed text-text-secondary border-t border-border-dim/50 italic animate-in fade-in slide-in-from-top-1">
              {conciergeResponse}
            </div>
          )}
        </section>

        <LiveAlertsFeed alerts={latestAlerts} />
      </main>
    </div>
  );
}
