import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User, Coins, MapPin, Utensils, Bath, LogOut, MessageSquareCode, Bell, Zap, Sparkles } from 'lucide-react';
import { predictCrowdIssues, VenueState } from '../engine/smartAI';
import { getAIMatchAdvice } from '../services/GeminiService';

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

  useEffect(() => {
    // Gemini Advisor logic
    const fetchAdvice = async () => {
      const matchInfo = `IPL: MI vs CSK at minute ${matchTime.minute}`;
      const status = aiMessage.text;
      const advice = await getAIMatchAdvice(matchInfo, status);
      setGuruAdvice(advice);
    };
    
    // Throttle advice to avoid excessive API calls
    const timer = setTimeout(fetchAdvice, 3000);
    return () => clearTimeout(timer);
  }, [matchTime.minute]);

  useEffect(() => {
    if (!zones) return;
    
    const venueState: VenueState = {
      zones,
      matchMinute: matchTime.minute,
      isHalftime: matchTime.minute >= 45 && matchTime.minute <= 60,
      isFullTime: matchTime.minute >= 90
    };

    const predictions = predictCrowdIssues(venueState);
    if (predictions.length > 0) {
      const top = predictions[0];
      let state = 'normal';
      if (top.confidence > 80) state = 'danger';
      else if (top.confidence > 70) state = 'warning';
      
      setAiMessage({ state, text: top.issue + " " + top.recommendation });
    }
  }, [zones, matchTime.minute]);

  const quickActions = [
    { id: 'seat', label: 'My Seat', icon: MapPin, color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
    { id: 'food', label: 'Find Food', icon: Utensils, color: 'text-accent-amber', bg: 'bg-accent-amber/10' },
    { id: 'restroom', label: 'Restroom', icon: Bath, color: 'text-accent-purple', bg: 'bg-accent-purple/10' },
    { id: 'exit', label: 'Exit Route', icon: LogOut, color: 'text-accent-red', bg: 'bg-accent-red/10' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden animate-fade-in">
      {/* Top Header */}
      <div className="h-[60px] border-b border-border-dim flex items-center justify-between px-4 bg-bg-card shrink-0">
        <div className="flex items-center gap-2 font-bold text-sm tracking-tighter uppercase italic">
          <div className="p-1 bg-accent-blue/10 rounded border border-accent-blue/20">
            <MessageSquareCode size={16} className="text-accent-blue" />
          </div>
          VENUEIQ
        </div>
        <div className="bg-accent-red/10 border border-accent-red/30 px-3 py-1 rounded-full flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-accent-red rounded-full animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
           <span className="text-[10px] font-bold text-accent-red tabular uppercase">
             MI vs CSK • {matchTime.minute}:{String(matchTime.second).padStart(2, '0')}
           </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-4">
        {/* Profile Stats Bar */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="bg-bg-card border border-border-dim rounded-xl p-3 flex flex-col gap-1 relative overflow-hidden group">
             <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                <User size={12} className="text-accent-blue" /> Fan Identity
             </div>
             <div className="flex items-center gap-2">
                {userPhoto && (
                  <img src={userPhoto} alt="Profile" className="w-6 h-6 rounded-full border border-accent-blue/30" referrerPolicy="no-referrer" />
                )}
                <span className="text-sm font-bold truncate">{name}</span>
             </div>
             <span className="text-[9px] text-text-secondary font-mono tracking-tighter">SEC B • R12 • S4</span>
             <button 
               onClick={onLogout}
               aria-label="Logout"
               className="absolute top-2 right-2 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity hover:text-accent-red"
             >
               <LogOut size={12} />
             </button>
          </div>
          <div className="bg-bg-card border border-border-dim rounded-xl p-3 flex flex-col justify-center gap-1">
             <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                <Coins size={12} className="text-accent-amber" /> Credits
             </div>
             <div className="flex items-baseline gap-1">
                <span className="text-lg font-mono font-black text-accent-amber tabular">{points}</span>
                <span className="text-[9px] text-text-secondary">PTS</span>
             </div>
          </div>
        </div>

        {/* AI Status Panel */}
        <div className="bg-bg-card rounded-xl border border-border-dim overflow-hidden shadow-lg flex flex-col">
          <div className="panel-header py-2 px-3">
             <span className="flex items-center gap-2">
                <Zap size={12} className="text-accent-blue" /> 
                System Analysis
             </span>
             <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                aiMessage.state === 'danger' ? 'bg-accent-red/20 text-accent-red' :
                aiMessage.state === 'warning' ? 'bg-accent-amber/20 text-accent-amber' :
                'bg-accent-green/20 text-accent-green'
             }`}>
                {aiMessage.state === 'normal' ? 'NOMINAL' : aiMessage.state === 'warning' ? 'CAUTION' : 'CRITICAL'}
             </span>
          </div>
          <div className="p-3">
            <p className="text-xs leading-relaxed text-text-primary font-medium">{aiMessage.text}</p>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              aria-label={`Navigate to ${action.label}`}
              className="bg-bg-card p-3 rounded-xl border border-border-dim flex flex-col items-center gap-2 hover:bg-bg-card-hover active:scale-95 transition-all text-center"
            >
              <div className={`${action.color} opacity-80`}><action.icon size={18} /></div>
              <span className="text-[8px] font-black text-text-secondary uppercase tracking-tighter">{action.label}</span>
            </button>
          ))}
        </div>

        {/* Activity Feed */}
        <div className="bg-bg-card rounded-xl border border-border-dim flex-1 flex flex-col min-h-0">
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
               "{guruAdvice}"
             </p>
          </div>
        </div>

        <div className="bg-bg-card rounded-xl border border-border-dim flex-1 flex flex-col min-h-0">
          <div className="panel-header py-2 px-3">
             <span className="flex items-center gap-2">
                <Bell size={12} /> Live Event Feed
             </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
             {latestAlerts.length > 0 ? latestAlerts.map((alert, i) => (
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
               <div className="h-full flex items-center justify-center text-[10px] text-text-secondary uppercase font-bold tracking-[0.2em] opacity-40">
                  Buffer Empty
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
