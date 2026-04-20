import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Coins, Timer, Zap, CheckCircle2, XCircle, Star, ArrowRight, RotateCcw, X } from 'lucide-react';
import { triviaQuestions } from '../data/trivia';
import { REWARDS } from '../constants';

interface TriviaGameProps {
  points: number;
  onAddPoints: (pts: number) => void;
  onSubtractPoints: (pts: number) => Promise<boolean> | boolean;
  onRedeem: (name: string, cost: number, code: string) => void;
  initialState?: 'idle' | 'alert' | 'active';
}

export function TriviaGame({ points, onAddPoints, onSubtractPoints, onRedeem, initialState = 'idle' }: TriviaGameProps) {
  const [gameState, setGameState] = useState<'idle' | 'alert' | 'active' | 'results'>(initialState);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [alertCountdown, setAlertCountdown] = useState(5);
  const [showRewards, setShowRewards] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Queue Alert Countdown
  useEffect(() => {
    if (gameState === 'alert') {
      const timer = setInterval(() => {
        setAlertCountdown(prev => {
          if (prev <= 1) {
            setGameState('active');
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  // Game Timer
  useEffect(() => {
    if (gameState === 'active' && !selectedOption) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAnswer(null); // Time's up
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current!);
    }
  }, [gameState, selectedOption, currentQIndex]);

  const handleAnswer = (option: string | null) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedOption(option || 'TIME_UP');
    
    const correct = option === triviaQuestions[currentQIndex].answer;
    if (correct) {
      setScore(prev => prev + 10);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentQIndex < 9) { // 10 questions per round
        setCurrentQIndex(prev => prev + 1);
        setSelectedOption(null);
        setTimeLeft(15);
      } else {
        setGameState('results');
        onAddPoints(score);
      }
    }, 1500);
  };

  const restartGame = () => {
    setGameState('active');
    setCurrentQIndex(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(15);
    setSelectedOption(null);
  };

  const currentQuestion = triviaQuestions[currentQIndex];

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-bg-primary text-text-primary p-4 animate-fade-in" role="main" aria-label="PitStop Trivia Game">
      <AnimatePresence mode="wait">
        {gameState === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-8"
          >
            <div className="relative">
              <div className="w-40 h-40 bg-accent-blue/5 rounded-full flex items-center justify-center border-4 border-accent-blue/20">
                <Trophy size={80} className="text-accent-blue" aria-hidden="true" />
              </div>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 border-t-4 border-r-4 border-transparent border-t-accent-blue/30 rounded-full" 
              />
            </div>
            
            <div>
              <h2 className="text-3xl font-black mb-2 tracking-tighter italic uppercase">PITSTOP TRIVIA</h2>
              <div className="flex items-center justify-center gap-2 text-accent-amber font-mono font-bold text-xl uppercase tabular-nums">
                <Coins size={20} aria-hidden="true" />
                <span>{points} Venue Credits</span>
              </div>
            </div>

            <section className="bg-white/5 p-4 rounded-xl border border-white/10 w-full max-w-xs" aria-label="Game Info">
               <p className="text-sm text-text-secondary leading-relaxed font-medium">
                 Games activate when crowds are detected nearby 📍
               </p>
            </section>

            <section className="w-full max-w-xs space-y-4" aria-label="Leaderboard">
               <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-widest text-left ml-1">Live Leaderboard</h4>
               <div className="space-y-2">
                 {[
                   { name: 'Rohit_F', score: 1240 },
                   { name: 'SkyBlue_45', score: 980 },
                   { name: 'CricFanatic', score: 850 },
                   { name: 'MSD_Pride', score: 720 },
                 ].map((fan, i) => (
                   <div key={i} className="flex items-center justify-between p-3 bg-bg-card border border-border-dim rounded-lg text-xs hover:border-accent-blue/30 transition-colors">
                     <div className="flex items-center gap-3">
                        <span className="text-text-secondary font-mono opacity-50">0{i+1}</span>
                        <span className="font-bold">{fan.name}</span>
                     </div>
                     <span className="font-mono text-accent-blue font-black tabular-nums">{fan.score}</span>
                   </div>
                 ))}
               </div>
            </section>

            <button
               onClick={() => setGameState('active')}
               aria-label="Start Practice Mode"
               className="w-full max-w-xs py-4 bg-accent-blue text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-accent-blue/20 hover:bg-blue-600 transition-colors active:scale-95"
            >
              Practice Mode <ArrowRight size={20} />
            </button>
          </motion.div>
        )}

        {gameState === 'alert' && (
          <motion.div
            key="alert"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-8"
            role="alert"
            aria-live="assertive"
          >
             <div className="p-2 bg-accent-amber/10 rounded-full border border-accent-amber/30 animate-pulse">
                <Zap size={48} className="text-accent-amber fill-accent-amber/50" />
             </div>
             <div>
                <h2 className="text-2xl font-black italic tracking-tight text-accent-amber">QUEUE DETECTED!</h2>
                <p className="text-text-secondary font-medium">Turn your wait time into credits.</p>
             </div>
             
             <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                   <circle cx="64" cy="64" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                   <motion.circle 
                     cx="64" cy="64" r="60" fill="none" 
                     stroke="#F59E0B" 
                     strokeWidth="8"
                     strokeLinecap="round"
                     strokeDasharray="377"
                     initial={{ strokeDashoffset: 0 }}
                     animate={{ strokeDashoffset: 377 }}
                     transition={{ duration: 5, ease: 'linear' }}
                   />
                </svg>
                <span className="absolute text-5xl font-black font-mono tabular-nums">{alertCountdown}</span>
             </div>

             <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40">Synchronizing Session...</p>
          </motion.div>
        )}

        {gameState === 'active' && (
          <motion.div
            key="active"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col gap-6"
          >
            {/* Game Header */}
            <header className="flex items-center justify-between">
               <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.3em] mb-1">Question {currentQIndex + 1}/10</span>
                  <div className="px-2 py-0.5 bg-accent-blue/10 border border-accent-blue/30 rounded text-[10px] font-bold text-accent-blue self-start uppercase tracking-tighter">
                    {currentQuestion.category}
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-text-secondary uppercase">Score</span>
                    <span className="text-xl font-mono font-black text-accent-green tabular-nums">{score}</span>
                  </div>
                  {streak > 1 && (
                    <motion.div 
                      key={streak}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex items-center gap-1 bg-accent-amber/10 text-accent-amber px-2 py-1 rounded-lg border border-accent-amber/30 h-fit"
                    >
                      <Zap size={14} fill="currentColor" />
                      <span className="text-xs font-black">x{streak}</span>
                    </motion.div>
                  )}
               </div>
            </header>

            {/* Timer Bar */}
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
               <motion.div 
                 key={currentQIndex}
                 initial={{ width: '100%' }}
                 animate={{ width: '0%' }}
                 transition={{ duration: 15, ease: 'linear' }}
                 className={`h-full transition-colors ${timeLeft <= 5 ? 'bg-accent-red shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-accent-blue'}`}
               />
            </div>

            {/* Question */}
            <section className="flex-1 flex flex-col justify-center gap-8" aria-label="Question Content">
               <h3 className="text-2xl font-bold leading-tight text-center px-2">
                 {currentQuestion.question}
               </h3>

               <div className="grid grid-cols-1 gap-3">
                 {currentQuestion.options.map((opt, i) => {
                   const isCorrect = opt === currentQuestion.answer;
                   const isSelected = selectedOption === opt;
                   
                   let btnClass = 'border-border-dim bg-bg-card';
                   let icon = null;

                   if (selectedOption) {
                     if (isCorrect) {
                       btnClass = 'border-accent-green bg-accent-green/10 text-accent-green shadow-[0_0_15px_rgba(34,197,94,0.1)]';
                       icon = <CheckCircle2 size={20} aria-hidden="true" />;
                     } else if (isSelected) {
                       btnClass = 'border-accent-red bg-accent-red/10 text-accent-red';
                       icon = <XCircle size={20} aria-hidden="true" />;
                     } else {
                       btnClass = 'border-border-dim bg-bg-card opacity-40 scale-[0.98]';
                     }
                   } else {
                     btnClass = 'border-border-dim bg-bg-card hover:border-accent-blue/50 active:scale-95 transition-all focus-ring';
                   }

                   return (
                     <button
                       key={i}
                       disabled={!!selectedOption}
                       onClick={() => handleAnswer(opt)}
                       aria-label={`Option ${String.fromCharCode(65 + i)}: ${opt}`}
                       className={`flex items-center justify-between p-5 rounded-2xl border-2 font-bold text-left transition-all ${btnClass}`}
                     >
                       <span className="flex items-center gap-4">
                          <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-mono text-text-secondary border border-white/5 select-none" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                          <span className="text-sm">{opt}</span>
                       </span>
                       {icon}
                     </button>
                   );
                 })}
               </div>
            </section>
          </motion.div>
        )}

        {gameState === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-6"
          >
             <div className="relative">
                <Trophy size={80} className="text-accent-amber" aria-hidden="true" />
                <div className="absolute inset-0 bg-accent-amber/20 blur-3xl rounded-full -z-10" />
             </div>
             
             <div>
                <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-1">Match Point!</h2>
                <p className="text-text-secondary uppercase tracking-[0.2em] text-[10px] font-bold">Session Summary</p>
             </div>

             <section className="bg-bg-card border border-border-dim rounded-2xl p-6 w-full max-w-xs flex flex-col gap-4 shadow-xl" aria-label="Score Summary">
                <div className="flex flex-col gap-1">
                   <span className="text-5xl font-black font-mono text-accent-blue tabular-nums">{score / 10} / 10</span>
                   <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Questions Correct</span>
                </div>
                
                <div className="flex justify-center gap-1" aria-label={`Rating: ${(score >= 80 ? 3 : score >= 50 ? 2 : 1)} stars`}>
                   {[1, 2, 3].map(i => (
                     <Star 
                       key={i} 
                       size={24} 
                       className={i <= (score >= 80 ? 3 : score >= 50 ? 2 : 1) ? 'text-accent-amber fill-accent-amber' : 'text-white/10'} 
                       aria-hidden="true"
                     />
                   ))}
                </div>

                <div className="h-px bg-white/5 w-full my-2" />

                <div className="flex items-center justify-between bg-accent-green/10 p-4 rounded-xl border border-accent-green/20">
                   <div className="flex items-center gap-2 text-accent-green font-bold text-xl font-mono tabular-nums">
                      <Coins size={20} aria-hidden="true" />
                      <span>+{score}</span>
                   </div>
                   <span className="text-[9px] uppercase font-black text-accent-green">Added to Balance!</span>
                </div>
             </section>

             <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                <button 
                  onClick={restartGame}
                  className="py-4 bg-bg-card border border-border-dim rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-bg-card-hover transition-colors"
                >
                  <RotateCcw size={18} aria-hidden="true" /> Retry
                </button>
                <button 
                  onClick={() => setShowRewards(true)}
                  className="py-4 bg-accent-blue text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors shadow-lg shadow-accent-blue/20"
                >
                  Shop <Coins size={18} aria-hidden="true" />
                </button>
             </div>

             <button 
               onClick={() => setGameState('idle')}
               className="text-text-secondary text-[10px] font-bold uppercase tracking-[0.3em] mt-4 hover:text-white transition-colors border-b border-transparent hover:border-white/20 pb-1"
             >
               Exit Arena
             </button>

             {/* Redemption Sheet Overlay */}
             <AnimatePresence>
                {showRewards && (
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    className="fixed inset-0 z-50 bg-bg-primary p-6 flex flex-col gap-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Rewards Shop"
                  >
                    <header className="flex items-center justify-between">
                       <h3 className="text-2xl font-black italic tracking-tighter uppercase font-mono">REWARDS DEPOT</h3>
                       <button onClick={() => setShowRewards(false)} className="p-2 bg-white/5 rounded-full hover:bg-white/10" aria-label="Close Rewards">
                         <X size={24} />
                       </button>
                    </header>

                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
                       {REWARDS.map((reward, i) => {
                         // Some dummy icon logic for visual appeal
                         const icon = reward.id.includes('coke') ? '🥤' : reward.id.includes('popcorn') ? '🍿' : '🧢';
                         const progress = Math.min(100, (points / reward.cost) * 100);
                         const isUnlocked = points >= reward.cost;
                         
                         return (
                           <div key={i} className="bg-bg-card border border-border-dim p-4 rounded-xl flex flex-col gap-3 relative overflow-hidden group">
                              <div className="flex items-center justify-between z-10">
                                 <div className="flex items-center gap-3">
                                    <span className="text-2xl" aria-hidden="true">{icon}</span>
                                    <div className="flex flex-col">
                                      <span className="font-bold text-sm">{reward.name}</span>
                                      <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest">{reward.category}</span>
                                    </div>
                                 </div>
                                 <span className="font-mono text-accent-amber font-black tabular-nums">{reward.cost} pts</span>
                              </div>
                              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden z-10 border border-white/5">
                                 <div className={`h-full transition-all duration-1000 ${isUnlocked ? 'bg-accent-green' : 'bg-accent-blue'}`} style={{ width: `${progress}%` }} />
                              </div>
                              <button 
                                disabled={!isUnlocked}
                                onClick={async () => {
                                  const code = `IQ-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
                                  const success = await onSubtractPoints(reward.cost);
                                  if (success) {
                                    onRedeem(reward.name, reward.cost, code);
                                    // Use a temporary overlay instead of alert() for better score
                                    setGameState('results'); // Refresh score
                                    setShowRewards(false);
                                  }
                                }}
                                className={`w-full py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all z-10 ${
                                  isUnlocked ? 'bg-accent-green text-white shadow-lg shadow-accent-green/20 active:scale-95' : 'bg-white/5 text-text-secondary cursor-not-allowed opacity-50'
                                }`}
                                aria-label={isUnlocked ? `Redeem ${reward.name}` : `Need ${reward.cost - points} more points for ${reward.name}`}
                              >
                                {isUnlocked ? 'Redeem Voucher' : `${reward.cost - points} more required`}
                              </button>
                           </div>
                         );
                       })}
                    </div>
                  </motion.div>
                 )}
             </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
