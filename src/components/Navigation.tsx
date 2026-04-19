import React from 'react';
import { Home, MapPin, Gamepad2, Shield } from 'lucide-react';

export type ScreenType = 'home' | 'map' | 'game' | 'staff';

interface NavigationProps {
  activeScreen: ScreenType;
  setActiveScreen: (screen: ScreenType) => void;
  gameBadge?: number;
  staffBadge?: number;
}

export function Navigation({ activeScreen, setActiveScreen, gameBadge, staffBadge }: NavigationProps) {
  const tabs = [
    { id: 'home' as ScreenType, label: 'Home', icon: Home },
    { id: 'map' as ScreenType, label: 'Map', icon: MapPin },
    { id: 'game' as ScreenType, label: 'Game', icon: Gamepad2, badge: gameBadge },
    { id: 'staff' as ScreenType, label: 'Staff', icon: Shield, badge: staffBadge },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-bg-card border-t border-border-dim flex items-center justify-around z-40 px-2 pb-safe">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeScreen === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => setActiveScreen(tab.id)}
            aria-label={`Switch to ${tab.label} screen`}
            className={`flex flex-col items-center justify-center relative flex-1 h-full gap-1 transition-all ${
              isActive ? 'nav-tab-active' : 'text-text-secondary border-t-2 border-transparent'
            }`}
          >
            <div className="relative">
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {tab.badge && tab.badge > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-accent-red text-white text-[9px] flex items-center justify-center rounded-full border border-bg-card font-bold">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="text-[9px] font-bold uppercase tracking-wider">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
