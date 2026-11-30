'use client';

import React from 'react';
import { Sparkles, Compass, Shield, HeartHandshake } from 'lucide-react';

interface HomePlaceholderProps {
  onGoToDiscover: () => void;
}

export const HomePlaceholder: React.FC<HomePlaceholderProps> = ({ onGoToDiscover }) => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-sm mx-auto space-y-6">
      {/* Brand Icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center shadow-xl shadow-rose-500/30">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-neutral-950 flex items-center justify-center text-white text-xs">
          ✓
        </div>
      </div>

      {/* Title & Tagline */}
      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white tracking-tight">
          Coy Home
        </h2>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Existing core experience placeholder (Crush list, phone OTP, invite link).
        </p>
      </div>

      {/* Feature Pillars */}
      <div className="w-full bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4 text-left space-y-3">
        <div className="flex items-start space-x-3">
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 mt-0.5">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral-200">Double-Blind Privacy</h4>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Add someone to your crush list secretly. They only find out if they like you back.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 mt-0.5">
            <HeartHandshake className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral-200">Zero Public Rejection</h4>
            <p className="text-[11px] text-neutral-400 leading-snug">
              No awkward notifications or unrequited likes. Pure private discovery.
            </p>
          </div>
        </div>
      </div>

      {/* Switch to Discover CTA */}
      <div className="w-full pt-2">
        <button
          onClick={onGoToDiscover}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-xs shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
        >
          <Compass className="w-4 h-4" />
          <span>Open Discover Tab (Part B)</span>
        </button>
      </div>
    </div>
  );
};
