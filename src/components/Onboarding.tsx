import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, QrCode, CheckCircle2, ChevronRight, LogIn, ShieldCheck, Globe } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import { User } from 'firebase/auth';

interface OnboardingProps {
  onComplete: (name: string) => void;
  user: User | null;
}

export function Onboarding({ onComplete, user }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Sync step and name when user changes
  React.useEffect(() => {
    if (user) {
      setStep(2);
      if (!name) setName(user.displayName || '');
    }
  }, [user]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      setStep(2);
    } catch (e) {
      console.error(e);
    }
  };

  const handleNextStep = () => {
    if (step === 2 && !name.trim()) return;
    if (step === 3) {
      onComplete(name);
      return;
    }
    setStep(step + 1);
  };

  const startVerification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      handleNextStep();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-bg-primary z-[100] flex flex-col items-center justify-center p-6 bg-gradient-to-b from-bg-primary to-[#0f111a]">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center text-center gap-6"
          >
            <div className="w-20 h-20 bg-accent-blue/10 rounded-2xl flex items-center justify-center border border-accent-blue/30 relative">
              <Zap className="text-accent-blue fill-accent-blue" size={40} />
              <div className="absolute inset-0 bg-accent-blue/20 blur-xl rounded-full -z-10" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to VenueIQ</h1>
              <p className="text-text-secondary">Your AI-powered stadium companion</p>
            </div>
            
            <div className="relative w-64 h-48 bg-bg-card rounded-2xl border border-border-dim overflow-hidden flex items-center justify-center group">
               <div className="absolute inset-0 bg-accent-blue/5 animate-pulse" />
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                 className="relative w-32 h-32 text-accent-blue/20"
               >
                 <Globe size={128} strokeWidth={1} />
               </motion.div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="flex flex-col items-center gap-1">
                   <ShieldCheck className="text-accent-blue" size={32} />
                   <span className="text-[10px] font-black text-accent-blue/60 uppercase tracking-tighter">Production Guard</span>
                 </div>
               </div>
               
               {/* Scanning light sweeps */}
               <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-accent-blue to-transparent animate-[loading_3s_infinite_linear]" />
               <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-accent-blue to-transparent animate-[loading_3s_infinite_linear] [animation-delay:-1.5s]" />
            </div>

            <button
              onClick={handleGoogleSignIn}
              className="mt-4 w-full py-4 bg-white text-bg-primary rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-gray-100 transition-all shadow-lg active:scale-95"
            >
              <LogIn size={20} /> Sign in with Google
            </button>
            <p className="text-[10px] text-text-secondary uppercase tracking-[0.2em]">Secure cloud sync required for Credits</p>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col items-center text-center gap-6 w-full max-w-sm"
          >
            <h2 className="text-2xl font-bold">What's your name, fan?</h2>
            <div className="w-full relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="🏟️ Enter your fan name"
                className="w-full bg-bg-card border border-border-dim rounded-xl py-4 px-6 focus:outline-none focus:border-accent-blue transition-colors text-lg"
              />
            </div>
            <button
              onClick={handleNextStep}
              disabled={!name.trim()}
              className="w-full py-4 bg-accent-blue disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all"
            >
              Join the Match
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center gap-6 w-full max-w-sm"
          >
            {!isVerifying ? (
              <>
                <div className="w-full aspect-square bg-white p-8 rounded-3xl relative overflow-hidden flex items-center justify-center">
                  <QrCode size={180} className="text-bg-primary" />
                  <div className="absolute inset-0 bg-accent-green/10 flex flex-col items-center justify-center animate-pulse">
                    <div className="h-1 w-full bg-accent-green absolute top-1/2 -translate-y-1/2 animate-[scan_2s_infinite]" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Ticket Verification</h3>
                  <p className="text-text-secondary italic">"Almost there, {name}!"</p>
                </div>
                <button
                  onClick={startVerification}
                  className="w-full py-4 bg-accent-blue text-white rounded-xl font-bold"
                >
                  Scan QR Ticket
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-6 py-12">
                 <motion.div 
                   initial={{ scale: 0 }}
                   animate={{ scale: [0, 1.2, 1] }}
                   transition={{ duration: 0.5 }}
                   className="w-20 h-20 bg-accent-green/20 rounded-full flex items-center justify-center border border-accent-green/40"
                 >
                   <CheckCircle2 size={48} className="text-accent-green" />
                 </motion.div>
                 <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-accent-green">Ticket Verified!</h3>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                      <p className="text-sm text-text-secondary uppercase tracking-widest">Seat Allocation</p>
                      <p className="text-xl font-bold">Section B, Row 12, Seat 4</p>
                    </div>
                 </div>
                 <button
                    onClick={handleNextStep}
                    className="w-full py-4 bg-accent-green text-white rounded-xl font-bold animate-bounce"
                  >
                    Enter VenueIQ
                  </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        @keyframes scan {
          0% { top: 10%; }
          100% { top: 90%; }
        }
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  );
}
