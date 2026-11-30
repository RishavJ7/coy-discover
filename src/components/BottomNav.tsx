'use client';

import React from 'react';
import { Home, Compass } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'discover';
  onTabChange: (tab: 'home' | 'discover') => void;
  matchesCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  matchesCount,
}) => {
  return (
    <nav className="sticky bottom-0 z-40 bg-neutral-900/90 backdrop-blur-xl border-t border-neutral-800/80 px-6 py-2">
      <div className="flex items-center justify-around max-w-xs mx-auto">
        {/* Home Tab */}
        <button
          onClick={() => onTabChange('home')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-200 ${
            activeTab === 'home'
              ? 'text-rose-500 scale-105'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
          aria-label="Home Tab"
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] font-semibold tracking-wide">Home</span>
        </button>

        {/* Discover Tab (Core Part B) */}
        <button
          onClick={() => onTabChange('discover')}
          className={`relative flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-200 ${
            activeTab === 'discover'
              ? 'text-rose-500 scale-105'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
          aria-label="Discover Tab"
        >
          <div className="relative">
            <Compass className="w-5 h-5 mb-0.5" />
            {matchesCount > 0 && (
              <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-neutral-900 animate-pulse" />
            )}
          </div>
          <span className="text-[11px] font-semibold tracking-wide">Discover</span>
        </button>
      </div>
    </nav>
  );
};
