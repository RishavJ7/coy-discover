'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MapPin, Sparkles, Clock, MessageCircle, X, Layers } from 'lucide-react';
import { MatchProfile } from '@/types';

interface MatchesViewProps {
  matches: MatchProfile[];
  onGoToStack: () => void;
  isLoading: boolean;
}

export const MatchesView: React.FC<MatchesViewProps> = ({
  matches,
  onGoToStack,
  isLoading,
}) => {
  const [selectedMatch, setSelectedMatch] = useState<MatchProfile | null>(null);

  const formatMatchedTime = (isoString: string) => {
    try {
      const matchDate = new Date(isoString);
      const diffMs = Date.now() - matchDate.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMins / 60);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return matchDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-4 grid grid-cols-2 gap-3 max-w-md mx-auto w-full">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-56 rounded-2xl bg-neutral-900 border border-neutral-800 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6 max-w-sm mx-auto">
        <div className="w-20 h-20 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center shadow-inner">
          <Heart className="w-9 h-9 text-neutral-600" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white tracking-tight">
            No matches yet
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            When you swipe right on someone who has also swiped right on you, they will appear here. No one ever knows you liked them unless it is mutual!
          </p>
        </div>

        <button
          onClick={onGoToStack}
          className="py-3 px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-semibold text-xs shadow-lg shadow-rose-500/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center space-x-2"
        >
          <Layers className="w-4 h-4" />
          <span>Start Discovering</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 max-w-md mx-auto w-full overflow-y-auto space-y-4 pb-20">
      {/* Subheader */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-lg font-black text-white tracking-tight flex items-center space-x-2">
            <span>Your Matches</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
              {matches.length}
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            People you mutually liked on Coy
          </p>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-2 gap-3">
        {matches.map((match) => (
          <motion.div
            key={match.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            onClick={() => setSelectedMatch(match)}
            className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer shadow-lg bg-neutral-900 border border-neutral-800 hover:border-rose-500/50 transition-all duration-300"
          >
            {/* Match Photo */}
            <img
              src={match.photoUrl}
              alt={match.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />

            {/* Matched Timestamp Pill */}
            <div className="absolute top-2.5 right-2.5 bg-neutral-950/70 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] text-neutral-300 font-medium flex items-center space-x-1 border border-white/10">
              <Clock className="w-3 h-3 text-rose-400" />
              <span>{formatMatchedTime(match.matchedAt)}</span>
            </div>

            {/* Match Info Bottom */}
            <div className="absolute inset-x-0 bottom-0 p-3 space-y-1">
              <div className="flex items-baseline space-x-1.5">
                <span className="text-base font-bold text-white tracking-tight">
                  {match.name}
                </span>
                <span className="text-sm text-neutral-300 font-light">
                  {match.age}
                </span>
              </div>

              <div className="flex items-center text-[11px] text-neutral-400 truncate">
                <MapPin className="w-3 h-3 text-rose-400 shrink-0 mr-1" />
                <span className="truncate">{match.location}</span>
              </div>

              {/* Top Interest Tag */}
              {match.interests[0] && (
                <div className="pt-1">
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/10">
                    {match.interests[0]}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detail Modal Drawer when tapping a match */}
      <AnimatePresence>
        {selectedMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedMatch(null)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Photo */}
              <div className="relative h-72 w-full">
                <img
                  src={selectedMatch.photoUrl}
                  alt={selectedMatch.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
              </div>

              {/* Profile Details */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <h3 className="text-2xl font-black text-white">
                      {selectedMatch.name}
                    </h3>
                    <span className="text-xl text-neutral-400 font-light">
                      {selectedMatch.age}
                    </span>
                    <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>
                  <div className="flex items-center text-xs text-neutral-400 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 mr-1" />
                    <span>{selectedMatch.location}</span>
                  </div>
                </div>

                <div className="bg-neutral-800/60 rounded-2xl p-3 border border-neutral-700/50">
                  <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    About
                  </h4>
                  <p className="text-xs text-neutral-200 leading-relaxed">
                    {selectedMatch.bio}
                  </p>
                </div>

                <div>
                  <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Interests
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMatch.interests.map((interest, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-200 border border-neutral-700"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    alert(`Starting chat with ${selectedMatch.name}! In full Coy app, this connects to private chat.`);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-500/30 flex items-center justify-center space-x-2 hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send a Message</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
