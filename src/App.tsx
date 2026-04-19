/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from './hooks/useSocket';
import { Onboarding } from './components/Onboarding';
import { Navigation, ScreenType } from './components/Navigation';
import { HomeScreen } from './components/HomeScreen';
import { VenueMap } from './components/VenueMap';
import { TriviaGame } from './components/TriviaGame';
import { StaffDashboard } from './components/StaffDashboard';
import { Toast, ToastMessage } from './components/Toast';
import { auth, db, doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, addDoc } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarded, setOnboarded] = useState(false);
  const [userName, setUserName] = useState('');
  const [activeScreen, setActiveScreen] = useState<ScreenType>('home');
  const [points, setPoints] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mapPreset, setMapPreset] = useState<string | undefined>(undefined);
  const [gameBadge, setGameBadge] = useState(0);

  const { zones, matchTime, alerts, gameTrigger } = useSocket();

  // Auth & Profile Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Fetch or create profile
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserName(data.displayName);
          setPoints(data.points);
          setOnboarded(true);
        } else {
          setOnboarded(false);
        }
      } else {
        setOnboarded(false);
        setPoints(0);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }].slice(-3));
    setTimeout(() => removeToast(id), 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleOnboardingComplete = async (name: string) => {
    if (!user) return;
    
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        displayName: name,
        points: 100, // Launch bonus
        onboardedAt: serverTimestamp(),
        email: user.email
      });
      
      setUserName(name);
      setPoints(100);
      setOnboarded(true);
      addToast(`Profile Created: Welcome ${name}! 🎉`, 'success');
    } catch (e: any) {
      console.error('Profile save error:', e);
      addToast(`Error: ${e.message || 'Profile sync failed'}`, 'danger');
    }
  };

  const handleAddPoints = async (pts: number) => {
    const newPoints = points + pts;
    setPoints(newPoints);
    
    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, { points: newPoints });
      } catch (e) {
        console.error('Points sync error', e);
      }
    }

    if (pts > 0) {
      addToast(`Earned ${pts} Venue Credits! 🎉`, 'success');
    }
    setGameBadge(0);
  };

  const handleSubtractPoints = async (pts: number) => {
    if (points >= pts) {
      const newPoints = points - pts;
      setPoints(newPoints);
      
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, { points: newPoints });
        } catch (e) {
          console.error('Points sync error', e);
        }
      }
      return true;
    }
    return false;
  };

  const handleRedeem = async (name: string, cost: number, code: string) => {
    if (!user) return;
    try {
      const rewardsRef = collection(db, 'users', user.uid, 'rewards');
      await addDoc(rewardsRef, {
        rewardId: name.toLowerCase().replace(/\s+/g, '_'),
        name,
        cost,
        redemptionCode: code,
        createdAt: serverTimestamp()
      });
      addToast(`Voucher saved to your profile! 🔖`, 'success');
    } catch (e) {
      console.error('Redeem error', e);
    }
  };

  const handleNavigateWithPreset = (preset: string) => {
    setMapPreset(preset);
    setActiveScreen('map');
  };

  const handleDemoAction = async (action: string) => {
    try {
      const res = await fetch(`/api/demo/${action}`, { method: 'POST' });
      const data = await res.json();
      addToast(data.message, 'info');
    } catch (e) {
      addToast('Command failed. Check connection.', 'danger');
    }
  };

  // Handle socket-triggered game
  useEffect(() => {
    if (gameTrigger) {
      addToast('🎮 Queue detected! Game activated in PitStop.', 'warning');
      setGameBadge(prev => prev + 1);
    }
  }, [gameTrigger]);

  // Handle screen change side effects
  const handleNav = (s: ScreenType) => {
    setActiveScreen(s);
    setMapPreset(undefined);
    if (s === 'game') {
      setGameBadge(0);
      // We don't clear gameTrigger here to allow the game to start in 'alert' mode
      // But we might want to clear it once the session actually starts inside TriviaGame
    }
  };

  // Handle new alerts
  useEffect(() => {
    if (alerts.length > 0 && onboarded && activeScreen !== 'staff') {
       const latest = alerts[0];
       if (latest.type === 'danger') {
         addToast(`🚨 CRITICAL: ${latest.zone} is overcrowded!`, 'danger');
       }
    }
  }, [alerts, onboarded, activeScreen]);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setActiveScreen('home');
      addToast('Signed out successfully.', 'info');
    } catch (e) {
      addToast('Error signing out.', 'danger');
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-bg-primary flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
        <p className="text-accent-blue font-mono text-xs uppercase tracking-widest animate-pulse">Initializing Systems...</p>
      </div>
    );
  }

  if (!onboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} user={user} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary max-w-[430px] mx-auto shadow-2xl relative overflow-hidden ring-1 ring-white/5">
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {activeScreen === 'home' && (
          <HomeScreen 
            name={userName} 
            points={points} 
            matchTime={matchTime} 
            zones={zones} 
            onNavigate={handleNavigateWithPreset}
            latestAlerts={alerts}
            userPhoto={user?.photoURL}
            onLogout={handleLogout}
          />
        )}
        {activeScreen === 'map' && (
          <VenueMap 
            zones={zones} 
            destinationPreset={mapPreset} 
          />
        )}
        {activeScreen === 'game' && (
          <TriviaGame 
            points={points} 
            onAddPoints={handleAddPoints} 
            onSubtractPoints={handleSubtractPoints}
            onRedeem={handleRedeem}
            initialState={gameTrigger ? 'alert' : 'idle'}
          />
        )}
        {activeScreen === 'staff' && (
          <StaffDashboard 
            zones={zones} 
            matchTime={matchTime} 
            alerts={alerts}
            onDemoAction={handleDemoAction}
          />
        )}
      </main>

      <Navigation 
        activeScreen={activeScreen} 
        setActiveScreen={handleNav}
        gameBadge={gameBadge}
        staffBadge={activeScreen !== 'staff' ? alerts.length : 0}
      />

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
