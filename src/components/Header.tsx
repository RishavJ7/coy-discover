'use client';

import React from 'react';
import { Sparkles, RotateCcw, Heart, Layers } from 'lucide-react';

interface HeaderProps {
  activeView: 'stack' | 'matches';
  onViewChange: (view: 'stack' | 'matches') => void;
  matchesCount: number;
  onReset: () => void;
  isResetting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onViewChange,
  matchesCount,
  onReset,
  isResetting,
}) => {
  return (
    <header className="px-4 py-3 bg-neutral-900/80 backdrop-blur-md border-b border-neutral-800/80 sticky top-0 z-30 flex items-center justify-between">
      {/* Brand Logo */}
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-400 flex items-center justify-center shadow-lg shadow-rose-500/25">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="text-xl font-black tracking-tight bg-gradient-to-r from-rose-500 to-rose-400 bg-clip-text text-transparent">
            coy
          </span>
          <span className="ml-1 text-[10px] font-semibold tracking-wider text-rose-400/90 uppercase px-1.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
            Discover
          </span>
        </div>
      </div>

      {/* Segmented View Switcher */}
      <div className="flex items-center bg-neutral-800/90 p-1 rounded-full border border-neutral-700/60 shadow-inner">
        <button
          onClick={() => onViewChange('stack')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
            activeView === 'stack'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
              : 'text-neutral-400 hover:text-white'
          }`}
          title="Swipe Stack"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Feed</span>
        </button>

        <button
          onClick={() => onViewChange('matches')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
            activeView === 'matches'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
              : 'text-neutral-400 hover:text-white'
          }`}
          title="Mutual Matches"
        >
          <Heart className="w-3.5 h-3.5 fill-current" />
          <span>Matches</span>
          {matchesCount > 0 && (
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold leading-none ${
                activeView === 'matches'
                  ? 'bg-white text-rose-600'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {matchesCount}
            </span>
          )}
        </button>
      </div>

      {/* Reset Demo Button */}
      <button
        onClick={onReset}
        disabled={isResetting}
        className="p-2 rounded-full text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 active:scale-95 transition-all relative group"
        title="Reset Demo Data"
      >
        <RotateCcw
          className={`w-4 h-4 ${isResetting ? 'animate-spin text-rose-400' : ''}`}
        />
        <span className="sr-only">Reset Demo</span>
      </button>
    </header>
  );
};
