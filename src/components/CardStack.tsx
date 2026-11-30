'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, X, RotateCcw, Sparkles, MessageCircleHeart } from 'lucide-react';
import { SwipeCard } from './SwipeCard';
import { UserProfile, SwipeAction, MatchProfile } from '@/types';

interface CardStackProps {
  profiles: UserProfile[];
  onSwipe: (targetUserId: string, action: SwipeAction) => Promise<{ matched: boolean; match?: MatchProfile }>;
  onViewMatches: () => void;
  onReset: () => void;
  isLoading: boolean;
  isResetting: boolean;
}

export const CardStack: React.FC<CardStackProps> = ({
  profiles,
  onSwipe,
  onViewMatches,
  onReset,
  isLoading,
  isResetting,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<SwipeAction | null>(null);

  // Sync index when profiles array resets
  useEffect(() => {
    setCurrentIndex(0);
  }, [profiles]);

  const activeProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];

  const handleCardSwipe = useCallback(
    async (action: SwipeAction) => {
      if (!activeProfile) return;

      const targetId = activeProfile.id;
      setSwipeDirection(action);

      // Optimistically advance card stack
      setCurrentIndex((prev) => prev + 1);

      // Fire swipe API in background
      try {
        await onSwipe(targetId, action);
      } catch (err) {
        console.error('Swipe error:', err);
      }
    },
    [activeProfile, onSwipe]
  );

  // Keyboard shortcut listener for desktop friendliness
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid triggering when focused on inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleCardSwipe('pass');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleCardSwipe('like');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCardSwipe]);

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full h-[540px] max-w-sm rounded-3xl bg-neutral-900 border border-neutral-800 animate-pulse flex flex-col justify-end p-6 space-y-4">
          <div className="h-7 w-2/3 bg-neutral-800 rounded-lg" />
          <div className="h-4 w-1/3 bg-neutral-800 rounded-md" />
          <div className="h-14 w-full bg-neutral-800 rounded-lg" />
          <div className="flex space-x-2">
            <div className="h-6 w-16 bg-neutral-800 rounded-full" />
            <div className="h-6 w-20 bg-neutral-800 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  // Empty State: All profiles swiped
  if (!activeProfile || currentIndex >= profiles.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-600/30 via-rose-500/20 to-neutral-800 border border-rose-500/30 flex items-center justify-center shadow-xl shadow-rose-500/10"
        >
          <Sparkles className="w-10 h-10 text-rose-400" />
        </motion.div>

        <div className="space-y-2 max-w-xs">
          <h3 className="text-2xl font-black text-white tracking-tight">
            You've seen everyone!
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed">
            There are no more new profiles in your area right now. Check your mutual matches or reset demo data to try swiping again.
          </p>
        </div>

        <div className="flex flex-col w-full max-w-xs space-y-3 pt-2">
          <button
            onClick={onViewMatches}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-semibold text-sm shadow-lg shadow-rose-500/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
          >
            <MessageCircleHeart className="w-4 h-4" />
            <span>View Matches</span>
          </button>

          <button
            onClick={onReset}
            disabled={isResetting}
            className="w-full py-3.5 px-4 rounded-2xl bg-neutral-800/90 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-sm active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
          >
            <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin text-rose-400' : ''}`} />
            <span>{isResetting ? 'Resetting Demo...' : 'Reset Demo Profiles'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between p-4 max-w-md mx-auto w-full">
      {/* Cards Display Container */}
      <div className="relative w-full h-[540px] my-auto">
        <AnimatePresence mode="popLayout">
          {/* Active Front Card */}
          <SwipeCard
            key={activeProfile.id}
            profile={activeProfile}
            isFront={true}
            onSwipe={handleCardSwipe}
          />

          {/* Peek Next Card Behind */}
          {nextProfile && (
            <SwipeCard
              key={nextProfile.id}
              profile={nextProfile}
              isFront={false}
              onSwipe={() => {}}
              styleOffset={1}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Action Buttons Toolbar & Keyboard Hints */}
      <div className="mt-4 flex flex-col items-center space-y-3">
        <div className="flex items-center justify-center space-x-6">
          {/* Pass Button */}
          <button
            onClick={() => handleCardSwipe('pass')}
            className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-700/80 shadow-xl flex items-center justify-center text-neutral-400 hover:text-rose-500 hover:border-rose-500/60 hover:bg-rose-500/10 active:scale-90 transition-all duration-200 group"
            title="Pass (Left Arrow)"
            aria-label="Pass profile"
          >
            <X className="w-8 h-8 stroke-[2.5] group-hover:scale-110 transition-transform" />
          </button>

          {/* Like Button */}
          <button
            onClick={() => handleCardSwipe('like')}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-rose-600 via-rose-500 to-rose-400 border border-rose-400/40 shadow-xl shadow-rose-500/30 flex items-center justify-center text-white hover:brightness-110 active:scale-90 transition-all duration-200 group"
            title="Like (Right Arrow)"
            aria-label="Like profile"
          >
            <Heart className="w-8 h-8 fill-current group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Desktop Keyboard Shortcuts Hint */}
        <div className="hidden sm:flex items-center space-x-3 text-[11px] text-neutral-400 font-medium">
          <span className="flex items-center space-x-1">
            <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono text-[10px] text-neutral-300">
              ←
            </kbd>
            <span>Pass</span>
          </span>
          <span className="text-neutral-500">•</span>
          <span className="flex items-center space-x-1">
            <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono text-[10px] text-neutral-300">
              →
            </kbd>
            <span>Like</span>
          </span>
        </div>
      </div>
    </div>
  );
};
