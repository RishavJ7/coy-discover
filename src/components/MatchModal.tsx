'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, MessageCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { MatchProfile } from '@/types';
import { LOGGED_IN_USER } from '@/db/seedData';

interface MatchModalProps {
  match: MatchProfile | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export const MatchModal: React.FC<MatchModalProps> = ({
  match,
  onClose,
  onViewMatches,
}) => {
  useEffect(() => {
    if (match) {
      // Fire confetti bursts
      const count = 200;
      const defaults = {
        origin: { y: 0.7 },
        zIndex: 9999,
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });
      fire(0.2, {
        spread: 60,
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    }
  }, [match]);

  if (!match) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="w-full max-w-sm rounded-3xl bg-neutral-900 border border-neutral-800 p-6 flex flex-col items-center text-center space-y-6 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-rose-600/25 rounded-full blur-3xl pointer-events-none" />

          {/* Celebratory Icon & Header */}
          <div className="space-y-1">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 400 }}
              className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mutual Crush</span>
            </motion.div>

            <h2 className="text-3xl font-black tracking-tight text-white">
              It&apos;s a Match!
            </h2>
            <p className="text-xs text-neutral-400">
              You and <span className="text-rose-400 font-semibold">{match.name}</span> liked each other
            </p>
          </div>

          {/* Dual Overlapping Interlocking Avatars */}
          <div className="relative flex items-center justify-center py-2">
            {/* User Me Avatar */}
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring' }}
              className="relative z-10 w-24 h-24 rounded-full border-4 border-neutral-900 overflow-hidden shadow-2xl ring-4 ring-rose-500/40"
            >
              <img
                src={LOGGED_IN_USER.photoUrl}
                alt="You"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Pulsing Interlocking Heart Badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="absolute z-30 w-11 h-11 rounded-full bg-gradient-to-tr from-rose-600 to-rose-400 border-2 border-neutral-900 flex items-center justify-center shadow-lg shadow-rose-500/50"
            >
              <Heart className="w-5 h-5 text-white fill-current" />
            </motion.div>

            {/* Matched User Avatar */}
            <motion.div
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring' }}
              className="relative z-20 -ml-6 w-24 h-24 rounded-full border-4 border-neutral-900 overflow-hidden shadow-2xl ring-4 ring-rose-500/40"
            >
              <img
                src={match.photoUrl}
                alt={match.name}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          {/* Privacy Guarantee Note */}
          <div className="w-full bg-neutral-950/60 border border-neutral-800/80 rounded-2xl p-3 flex items-start space-x-2.5 text-left">
            <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <div className="text-[11px] text-neutral-300 leading-snug">
              <span className="font-semibold text-neutral-200">Double-blind privacy guaranteed:</span> Neither of you knew until you both swiped right.
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col w-full space-y-2.5 pt-1">
            <button
              onClick={() => {
                onClose();
                onViewMatches();
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm shadow-lg shadow-rose-500/30 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>View Mutual Matches</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 px-4 rounded-2xl bg-neutral-800 hover:bg-neutral-700/80 text-neutral-300 font-semibold text-xs active:scale-[0.98] transition-all"
            >
              Keep Discovering
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
